#!/usr/bin/env python3
"""UAT analysis (#86): prints every figure that analysis.md asks for.

Usage:  python analyse.py            # figures only (standard library)
        uv run --with matplotlib python analyse.py --charts [--out DIR]

Reads results/respondents.csv and results/experts.csv. An empty or unparseable
cell is never filled in: it is skipped and listed under "Data checks".
All figures are provisional until the withdrawal window closes (11 Dec 2026).
"""

import argparse
import csv
import math
import statistics as st
from collections import Counter
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
RES = HERE / "results"
DEFAULT_OUT = HERE.parents[3] / "run-logs" / "uat-analysis" / "charts"

# SUS_AVG: Lewis, J. R., & Sauro, J. (2018). Item benchmarks for the System Usability Scale. Journal of Usability
# Studies, 13(3), 158-167, p. 162 (PDF page 5): "a SUS score of 68 (an average overall system score)".
SUS_TARGET, SUS_AVG = 80, 68
TASK_TARGET = 90
ISSUES = []  # data problems, printed at the end

TASKS = {
    "Student": [("S1", "C_S1"), ("S4", "C_S4"), ("S3", "C_S3"), ("S2", "C_S2"), ("S5", "C_S5")],
    "Lecturer": [("L1", "C_L1"), ("L4", "C_L4"), ("S3L", "C_S3L"), ("L2", "C_L2"), ("L3", "C_L3"), ("L5", "C_L5")],
    "Student acting as administrator": [("A1", "C_A1"), ("A2", "C_A2"), ("A3", "C_A3")],
}
ROLE_LABEL = {
    "Student": "Student",
    "Lecturer": "Educator (tutor) using the lecturer card",
    "Student acting as administrator": "Student acting as administrator",
}
CATS = ["Done without help", "Done with help", "Not done", "Not tried"]
D8_OPTS = ["Notes on my topics", "Newer notes", "Lecturer-verified notes", "Popular notes", "Nothing, it is about right"]
D9_OPTS = ["Yes, mainly because it was popular", "Yes, although it was old", "Yes, although it was not on my topic", "No"]
E_ITEMS = [("E1_objectives", "E1 Objectives met"), ("E2_performance", "E2 Performance"), ("E3_security", "E3 Security"),
           ("E4_error_free", "E4 Error-free"), ("E5_slide_feed", "E5 Short slide notes are useful"),
           ("E6_trust", "E6 Verification and \"Why this note?\" help trust")]
SUS_COLS = [f"SUS{i}" for i in range(1, 11)]
G_MAP = {"1": 1, "2": 2, "3": 3, "4": 4, "5 or more": 5}  # "5 or more" counted as 5 (a lower bound)


def num(v, where, lo=1, hi=5):
    """Integer in [lo, hi] or None (recorded as an issue unless the cell is empty by design)."""
    v = (v or "").strip()
    if v == "":
        return None
    try:
        n = int(v)
    except ValueError:
        ISSUES.append(f"unparseable value {v!r} at {where}")
        return None
    if not lo <= n <= hi:
        ISSUES.append(f"out-of-range value {n} at {where}")
        return None
    return n


def sus_score(items):
    """Standard SUS: odd items (x-1), even items (5-x), sum times 2.5. None if any item is missing."""
    if len(items) != 10 or any(x is None for x in items):
        return None
    odd = sum(items[i] - 1 for i in (0, 2, 4, 6, 8))
    even = sum(5 - items[i] for i in (1, 3, 5, 7, 9))
    return (odd + even) * 2.5


def self_check():
    assert sus_score([3] * 10) == 50
    assert sus_score([5, 1] * 5) == 100
    assert sus_score([1, 5] * 5) == 0
    assert sus_score([5, 1, 5, 1, 5, 1, 5, 1, 5, None]) is None


def sign_test_p(w, l):
    n = w + l
    if n == 0:
        return 1.0
    k = min(w, l)
    cdf = sum(math.comb(n, i) for i in range(k + 1)) / 2**n
    return min(1.0, 2 * cdf)


def mean(xs):
    return st.mean(xs) if xs else float("nan")


def sd(xs):
    return st.stdev(xs) if len(xs) > 1 else float("nan")


def summary(xs):
    return f"n={len(xs)} mean={mean(xs):.2f} SD={sd(xs):.2f} median={st.median(xs):.2f} min={min(xs):g} max={max(xs):g}"


def load(name):
    with open(RES / name, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def parse_multi(cell, options, where):
    """Split a Google Forms checkbox cell on known options (one option contains a comma)."""
    rest = (cell or "").strip()
    found = []
    for o in sorted(options, key=len, reverse=True):
        if o in rest:
            found.append(o)
            rest = rest.replace(o, "")
    rest = rest.replace(",", "").strip()
    if rest:
        ISSUES.append(f"unrecognised checkbox text {rest!r} at {where}")
    return found


def pct(a, b):
    return 100 * a / b if b else float("nan")


def collect(rows):
    """Everything the report and the charts need, as one dict."""
    d = {"n": len(rows)}
    for r in rows:
        r["_role"] = r["B4_role"]
    d["roles"] = Counter(r["_role"] for r in rows)
    for r in rows:
        if r["_role"] not in TASKS:
            ISSUES.append(f"unknown role {r['_role']!r} at {r['timestamp']}")
    ts = [datetime.strptime(r["timestamp"].replace(" GMT+8", ""), "%Y/%m/%d %I:%M:%S %p") for r in rows]
    d["ts"] = ts
    # SUS
    d["sus"] = []
    for i, r in enumerate(rows, 1):
        s = sus_score([num(r[c], f"row {i} {c}") for c in SUS_COLS])
        if s is None:
            ISSUES.append(f"row {i} ({r['_role']}): SUS not computable")
        r["_sus"] = s
    d["sus"] = [r["_sus"] for r in rows if r["_sus"] is not None]
    # tasks
    tasks = {}
    for role, tl in TASKS.items():
        for i, r in enumerate(rows, 1):
            if r["_role"] != role:
                continue
            for code, col in tl:
                v = r[col].strip()
                if v == "":
                    ISSUES.append(f"row {i} ({role}): task {code} empty although the role's card includes it")
                    continue
                if v not in CATS:
                    ISSUES.append(f"row {i}: task {code} has unknown value {v!r}")
                    continue
                tasks.setdefault((role, code), Counter())[v] += 1
        for r in rows:  # cells filled for the wrong role
            for rl, tl2 in TASKS.items():
                if rl != role and r["_role"] == role:
                    for code, col in tl2:
                        if r[col].strip():
                            ISSUES.append(f"{role} row has a value in {col} (other role's card)")
    d["tasks"] = tasks
    # D section: student and lecturer-card rows
    drows = [r for r in rows if r["_role"] in ("Student", "Lecturer")]
    for r in rows:
        if r["_role"] == "Student acting as administrator" and any(r[c].strip() for c in ("D1_first", "D3_ranked_count")):
            ISSUES.append("administrator row has D-section values")
    d["drows"] = drows
    for i, r in enumerate(drows, 1):
        r["_d3"] = num(r["D3_ranked_count"], f"D row {i} D3", 0, 5)
        r["_d4"] = num(r["D4_chrono_count"], f"D row {i} D4", 0, 5)
        for k, c in (("_d5a", "D5a_ranked_relevance"), ("_d5b", "D5b_chrono_relevance"),
                     ("_d6a", "D6a_ranked_satisfaction"), ("_d6b", "D6b_chrono_satisfaction")):
            r[k] = num(r[c], f"D row {i} {c}")
    return d


def paired(drows, ka, kb):
    pairs = [(r[ka], r[kb]) for r in drows if r[ka] is not None and r[kb] is not None]
    w = sum(a > b for a, b in pairs)
    e = sum(a == b for a, b in pairs)
    l = sum(a < b for a, b in pairs)
    return pairs, w, e, l


MEASURES = [
    ("Relevancy count (D3 vs D4, 0 to 5)", "_d3", "_d4"),
    ("Relevance rating (D5a vs D5b)", "_d5a", "_d5b"),
    ("Satisfaction (D6a vs D6b)", "_d6a", "_d6b"),
]


def report(rows, d, experts):
    n = d["n"]
    print("ALL FIGURES PROVISIONAL until withdrawal closes on 11 Dec 2026. Self-reported; convenience sample; facilitator present.")
    print(f"Rows read: {n} respondents, {len(experts)} expert(s). sessions.csv is empty by design (session matching skipped; D1_first from the form).\n")

    print("== Background (B1 to B4), n per question ==")
    for col, label in (("B4_role", "Role"), ("B1_gender", "Gender"), ("B2_age", "Age group"),
                       ("B3a_programme", "Programme"), ("B3b_year", "Year")):
        vals = [r[col].strip() for r in rows if r[col].strip()]
        print(f"{label} (n={len(vals)}): " + "; ".join(f"{k}={v}" for k, v in Counter(vals).most_common()))
    print(f"First submission {min(d['ts'])}, last {max(d['ts'])}")
    for role in TASKS:
        rr = [r for r in rows if r["_role"] == role]
        print(f"  {ROLE_LABEL[role]}: n={len(rr)}; gender " + ", ".join(f"{k}={v}" for k, v in Counter(r['B1_gender'] for r in rr).items())
              + "; age " + ", ".join(f"{k}={v}" for k, v in Counter(r['B2_age'] for r in rr).items())
              + "; programme " + ", ".join(f"{k}={v}" for k, v in Counter(r['B3a_programme'] for r in rr).most_common())
              + "; year " + ", ".join(f"{k}={v}" for k, v in Counter(r['B3b_year'] for r in rr).items())
              + f"; first {min(t for t, r0 in zip(d['ts'], rows) if r0['_role'] == role)}, last {max(t for t, r0 in zip(d['ts'], rows) if r0['_role'] == role)}")

    print("\n== SUS (standard scoring; sample SD) ==")
    for i, r in enumerate(rows, 1):
        print(f"  resp {i:2d} {r['_role'][:9]:9s} SUS={r['_sus']}")
    sus = d["sus"]
    print("All respondents:", summary(sus))
    for role in TASKS:
        xs = [r["_sus"] for r in rows if r["_role"] == role and r["_sus"] is not None]
        if xs:
            print(f"  {ROLE_LABEL[role]}:", summary(xs))
    m = mean(sus)
    print(f"Mean {m:.1f} vs target {SUS_TARGET}: {'MET' if m >= SUS_TARGET else 'NOT MET'}; vs average {SUS_AVG}: {m - SUS_AVG:+.1f}")
    print(f"  respondents at or above {SUS_TARGET}: {sum(x >= SUS_TARGET for x in sus)} of {len(sus)}; above {SUS_AVG}: {sum(x > SUS_AVG for x in sus)}")

    print("\n== Task completion (self-reported; rate = without help / all tried) ==")
    tot_w = tot_t = 0
    for role, tl in TASKS.items():
        print(f"{ROLE_LABEL[role]}:")
        for code, _ in tl:
            c = d["tasks"].get((role, code), Counter())
            tried = c["Done without help"] + c["Done with help"] + c["Not done"]
            rate = pct(c["Done without help"], tried)
            tot_w += c["Done without help"]
            tot_t += tried
            print(f"  {code:4s} n={sum(c.values())} without={c['Done without help']} with={c['Done with help']} not_done={c['Not done']} "
                  f"not_tried={c['Not tried']} tried={tried} rate={'n/a' if tried == 0 else f'{rate:.1f}%'} {'n/a' if tried == 0 else 'PASS' if rate >= TASK_TARGET else 'FAIL'}")
    print(f"Overall: {tot_w} without help / {tot_t} tried = {pct(tot_w, tot_t):.1f}% (target {TASK_TARGET}%): "
          f"{'MET' if pct(tot_w, tot_t) >= TASK_TARGET else 'NOT MET'}")
    sw = st_ = 0
    for (role, code), c in d["tasks"].items():
        if code != "S3L":
            sw += c["Done without help"]
            st_ += c["Done without help"] + c["Done with help"] + c["Not done"]
    print(f"Overall excluding S3L (reported with S3): {sw}/{st_} = {pct(sw, st_):.1f}%")

    print("\n== Ranked (Feed) vs newest-first (Following): student and lecturer-card rows ==")
    dr = d["drows"]
    print(f"D rows n={len(dr)} (administrator rows skip section D)")
    over5 = [r for r in dr if (r["_d3"] or 0) > 5 or (r["_d4"] or 0) > 5]
    print(f"Data errors (count above 5): {len(over5)}")
    for r in dr:
        pass
    ra = [r["_d3"] for r in dr if r["_d3"] is not None]
    ch = [r["_d4"] for r in dr if r["_d4"] is not None]
    print(f"Relevancy score ranked: {mean(ra) / 5 * 100:.1f}% (mean count {mean(ra):.2f}, SD {sd(ra):.2f}, n={len(ra)})")
    print(f"Relevancy score newest-first: {mean(ch) / 5 * 100:.1f}% (mean count {mean(ch):.2f}, SD {sd(ch):.2f}, n={len(ch)})")
    print(f"  Difference {(mean(ra) - mean(ch)) / 5 * 100:+.1f} percentage points")
    print("  (share of the 'three findable topic notes' is not defined in analysis.md: not computed)")
    for label, ka, kb in MEASURES:
        pairs, w, e, l = paired(dr, ka, kb)
        a = [p[0] for p in pairs]
        b = [p[1] for p in pairs]
        print(f"{label}: ranked mean={mean(a):.2f} SD={sd(a):.2f}; chrono mean={mean(b):.2f} SD={sd(b):.2f}; diff={mean(a) - mean(b):+.2f}; "
              f"higher/equal/lower for ranked = {w}/{e}/{l} (n={len(pairs)}); two-sided sign test p={sign_test_p(w, l):.4f} (small sample)")
    print("Split by D1 (which list was seen first):")
    for first in ("Feed", "Following"):
        sub = [r for r in dr if r["D1_first"].strip() == first]
        s = f"  first={first} n={len(sub)}: "
        for label, ka, kb in MEASURES:
            a = [r[ka] for r in sub if r[ka] is not None]
            b = [r[kb] for r in sub if r[kb] is not None]
            s += f"{label.split(' (')[0]} ranked {mean(a):.2f} / chrono {mean(b):.2f}; "
        print(s)
    pref = Counter(r["D7_preference"].strip() for r in dr if r["D7_preference"].strip())
    print(f"D7 preference (n={sum(pref.values())}): " + ", ".join(f"{k}={v}" for k, v in pref.items()))
    topic = Counter(r["D2_topic"].strip() for r in dr)
    print("D2 topic:", dict(topic))

    print("\n== E1 to E6 (all respondents) ==")
    for col, label in E_ITEMS:
        xs = [num(r[col], f"{col}") for r in rows]
        xs = [x for x in xs if x is not None]
        dist = Counter(xs)
        print(f"{label}: n={len(xs)} mean={mean(xs):.2f} SD={sd(xs):.2f} %4or5={pct(sum(x >= 4 for x in xs), len(xs)):.1f} "
              f"dist 1..5={[dist[i] for i in range(1, 6)]}")

    print("\n== NFR4: study apps (G1 now, G2 with NotaLah; '5 or more' counted as 5) ==")
    g1 = [G_MAP.get(r["G1_apps_before"].strip()) for r in rows]
    g2 = [G_MAP.get(r["G2_apps_with"].strip()) for r in rows]
    for name, g in (("G1", g1), ("G2", g2)):
        if any(x is None for x in g):
            ISSUES.append(f"{name}: empty or unparseable cell(s)")
    g1 = [x for x in g1 if x is not None]
    g2 = [x for x in g2 if x is not None]
    print(f"G1 n={len(g1)} dist 1..5+={[g1.count(i) for i in range(1, 6)]}; 3 or more: {sum(x >= 3 for x in g1)} ({pct(sum(x >= 3 for x in g1), len(g1)):.1f}%); "
          f"median={st.median(g1)}  (baseline survey 75%)")
    print(f"G2 n={len(g2)} dist 1..5+={[g2.count(i) for i in range(1, 6)]}; 1 or 2: {sum(x <= 2 for x in g2)} ({pct(sum(x <= 2 for x in g2), len(g2)):.1f}%); "
          f"median={st.median(g2)}  (target: fewer than three)")
    print("These are stated expectations, not observed behaviour.")

    print("\n== NFR5: D8 and D9 tallies (student and lecturer-card rows) ==")
    c8 = Counter()
    c9 = Counter()
    for i, r in enumerate(dr, 1):
        c8.update(parse_multi(r["D8_count_more"], D8_OPTS, f"D row {i} D8"))
        c9.update(parse_multi(r["D9_too_high"], D9_OPTS, f"D row {i} D9"))
    print("D8 (what should count for more; respondents may tick several):", {o: c8[o] for o in D8_OPTS})
    print("D9 (any note ranked too high):", {o: c9[o] for o in D9_OPTS})
    yes9 = sum(1 for r in dr if r["D9_too_high"].startswith("Yes"))
    print(f"  respondents answering Yes to D9: {yes9} of {len(dr)}")
    print("  Mapping: w1 Engagement ~ 'Popular notes' / 'popular' too-high; w2 Recency ~ 'Newer notes' / 'old'; "
          "w3 Lecturer validation ~ 'Lecturer-verified notes'; w4 Relevance ~ 'Notes on my topics' / 'not on my topic'.")

    print("\n== Experts (individually; n=%d, never averaged) ==" % len(experts))
    for i, x in enumerate(experts, 1):
        s = sus_score([num(x[c], f"expert {i} {c}") for c in SUS_COLS])
        print(f"X{i}: {x['B2_position']}, {x['B3_years']} years, naming: {x['A2_naming']}, tested {x['B4_tested_when']}")
        print(f"  SUS={s}; D1 useful={x['D1_useful']} D2 accuracy={x['D2_accuracy']} D3 verification={x['D3_verification']} D4 ranking={x['D4_ranking']}; "
              f"E1={x['E1_objectives']} E2={x['E2_performance']} E3={x['E3_security']} E4={x['E4_error_free']}")
        print(f"  B1_name empty: {x['B1_name'] == ''}")

    print("\n== Data checks ==")
    stamps = sorted(d["ts"])
    gaps = [(b - a).total_seconds() for a, b in zip(stamps, stamps[1:])]
    if len(stamps) > 1:
        print(f"Submissions span {(stamps[-1] - stamps[0]).total_seconds():.0f} s for {len(stamps)} forms; gaps min {min(gaps):.0f} s, max {max(gaps):.0f} s, median {st.median(gaps):.0f} s")
    cm = Counter(r["H1_comment"].strip() for r in rows if r["H1_comment"].strip())
    print(f"H1 comments: {sum(cm.values())} non-empty of {n}; {len(cm)} distinct; repeated verbatim: {sum(1 for v in cm.values() if v > 1)} texts "
          f"(max {max(cm.values(), default=0)} times)")
    print(f"Empty H1: {sum(1 for r in rows if not r['H1_comment'].strip())}")
    if ISSUES:
        for s in ISSUES:
            print("  ISSUE:", s)
    else:
        print("No unparseable, out-of-range or unexpectedly empty cells.")

    print("\n== Targets ==")
    students = d["roles"]["Student"]
    print(f"Valid responses: students {students} (target 20: {'met' if students >= 20 else 'not met'}), "
          f"lecturers 0 (educators using the lecturer card: {d['roles']['Lecturer']}), administrators {d['roles']['Student acting as administrator']}")
    print(f"Tasks: {pct(tot_w, tot_t):.1f}% | SUS mean {m:.1f} | G2 median {st.median(g2)}")


def charts(rows, d, out):
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    out.mkdir(parents=True, exist_ok=True)
    plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False, "savefig.dpi": 300,
                         "figure.dpi": 100, "axes.titlesize": 11, "axes.titleweight": "bold"})
    BLUE, ORANGE, GREY, GREEN, BLACK = "#0072B2", "#E69F00", "#999999", "#009E73", "#222222"
    LIKERT = ["#E66101", "#FDB863", "#E0E0E0", "#B2ABD2", "#5E3C99"]  # ColorBrewer PuOr: colour-blind safe diverging
    dr = d["drows"]
    prov = "Provisional until 11 Dec 2026"

    def save(fig, name):
        fig.savefig(out / name, bbox_inches="tight")
        plt.close(fig)

    # 1 SUS distribution
    sus = d["sus"]
    fig, ax = plt.subplots(figsize=(7, 4))
    bins = [x for x in range(40, 105, 5)]
    ax.hist(sus, bins=bins, color=BLUE, edgecolor="white")
    ax.axvline(mean(sus), color=BLACK, lw=2, label=f"Mean {mean(sus):.1f}")
    ax.axvline(SUS_TARGET, color=ORANGE, lw=2, ls="--", label=f"Target {SUS_TARGET}")
    ax.axvline(SUS_AVG, color=GREY, lw=2, ls=":", label=f"Average {SUS_AVG} (Lewis & Sauro, 2018)")
    ax.set_xlabel("SUS score (0 to 100)")
    ax.set_ylabel("Respondents")
    ax.set_title(f"SUS scores (n={len(sus)}, SD {sd(sus):.1f}, range {min(sus):g} to {max(sus):g})")
    ax.legend(frameon=False)
    fig.text(0.99, -0.02, prov, ha="right", fontsize=8, color=GREY)
    save(fig, "01_sus_distribution.png")

    # 2 ranked vs chrono means
    fig, axes = plt.subplots(1, 3, figsize=(9, 4))
    spec = [("Relevancy score (%)", "_d3", "_d4", 20, (0, 100)), ("Relevance rating (1 to 5)", "_d5a", "_d5b", 1, (0, 5)),
            ("Satisfaction (1 to 5)", "_d6a", "_d6b", 1, (0, 5))]
    for ax, (t, ka, kb, k, lim) in zip(axes, spec):
        a = [r[ka] * k for r in dr if r[ka] is not None]
        b = [r[kb] * k for r in dr if r[kb] is not None]
        vals = [mean(a), mean(b)]
        ax.bar(["Ranked\n(Feed)", "Newest first\n(Following)"], vals, yerr=[sd(a), sd(b)], capsize=4, color=[BLUE, ORANGE])
        for i, v in enumerate(vals):
            ax.text(i, v / 2, f"{v:.1f}" if k == 20 else f"{v:.2f}", ha="center", color="white", fontweight="bold")
        ax.set_title(t, fontsize=10)
        ax.set_ylim(*lim)
    fig.suptitle(f"Ranked vs newest-first: means with SD (n={len(dr)}, students and educators)", fontweight="bold")
    fig.text(0.99, -0.02, prov, ha="right", fontsize=8, color=GREY)
    fig.tight_layout()
    save(fig, "02_ranked_vs_newest_means.png")

    # 3 paired outcomes (diverging)
    fig, ax = plt.subplots(figsize=(7.5, 3.4))
    labels = ["Relevancy count", "Relevance rating", "Satisfaction"]
    for y, (lab, (_, ka, kb)) in enumerate(zip(labels, MEASURES)):
        _, w, e, l = paired(dr, ka, kb)
        ax.barh(y, -l, color=ORANGE, label="Newest first higher" if y == 0 else None)
        ax.barh(y, e, left=0, color="#CCCCCC", label="Equal" if y == 0 else None)
        ax.barh(y, w, left=e, color=BLUE, label="Ranked higher" if y == 0 else None)
        ax.text(-l - 0.3, y, str(l), ha="right", va="center")
        ax.text(e + w + 0.3, y, str(w), ha="left", va="center")
        ax.text(e / 2, y, str(e), ha="center", va="center")
    ax.set_yticks(range(3), labels)
    ax.invert_yaxis()
    ax.axvline(0, color=BLACK, lw=0.8)
    ax.set_xlabel("Respondents")
    ax.set_title(f"Paired comparison per respondent (n={len(dr)})")
    ax.legend(frameon=False, ncol=3, loc="upper center", bbox_to_anchor=(0.5, -0.22))
    ax.set_xlim(-12, 22)
    fig.text(0.99, -0.3, prov, ha="right", fontsize=8, color=GREY)
    save(fig, "03_ranked_vs_newest_paired.png")

    # 4 E1 to E6 stacked Likert
    fig, ax = plt.subplots(figsize=(8.5, 4.2))
    for y, (col, label) in enumerate(E_ITEMS):
        xs = [int(r[col]) for r in rows if r[col].strip()]
        cnt = Counter(xs)
        left = 0
        for s in range(1, 6):
            p = pct(cnt[s], len(xs))
            ax.barh(y, p, left=left, color=LIKERT[s - 1], edgecolor="white", label=f"{s}" if y == 0 else None)
            if p >= 6:
                ax.text(left + p / 2, y, f"{p:.0f}", ha="center", va="center", color="white" if s in (1, 5) else BLACK, fontsize=8)
            left += p
    ax.set_yticks(range(len(E_ITEMS)), [lab for _, lab in E_ITEMS])
    ax.invert_yaxis()
    ax.set_xlim(0, 100)
    ax.set_xlabel("% of respondents (1 = strongly disagree, 5 = strongly agree)")
    ax.set_title(f"Acceptance ratings E1 to E6 (n={d['n']})")
    ax.legend(title="Rating", ncol=5, frameon=False, loc="upper center", bbox_to_anchor=(0.4, -0.16))
    fig.text(0.01, -0.12, prov, ha="left", fontsize=8, color=GREY)
    save(fig, "04_acceptance_likert.png")

    # 5 task completion
    fig, ax = plt.subplots(figsize=(9, 4.4))
    xs, rates, ns, cols = [], [], [], []
    pal = {"Student": BLUE, "Lecturer": GREEN, "Student acting as administrator": ORANGE}
    for role, tl in TASKS.items():
        for code, _ in tl:
            c = d["tasks"].get((role, code), Counter())
            tried = c["Done without help"] + c["Done with help"] + c["Not done"]
            xs.append(code)
            rates.append(pct(c["Done without help"], tried))
            ns.append(tried)
            cols.append(pal[role])
    ax.bar(xs, rates, color=cols)
    for i, (r_, n_) in enumerate(zip(rates, ns)):
        ax.text(i, r_ + 1.5, f"{r_:.0f}%\nn={n_}", ha="center", fontsize=8)
    ax.axhline(TASK_TARGET, color=BLACK, ls="--", lw=1)
    ax.text(len(xs) - 0.5, TASK_TARGET + 1, f"Target {TASK_TARGET}%", ha="right", fontsize=8)
    ax.set_ylim(0, 118)
    ax.set_ylabel("Done without help, % of those who tried")
    ax.set_title("Task completion per task (self-reported)")
    from matplotlib.patches import Patch

    ax.legend(handles=[Patch(color=pal[k], label=ROLE_LABEL[k]) for k in pal], frameon=False, ncol=3, loc="upper center",
              bbox_to_anchor=(0.5, -0.1), fontsize=8)
    fig.text(0.99, -0.08, prov, ha="right", fontsize=8, color=GREY)
    save(fig, "05_task_completion.png")

    # 6 D7 preference
    pref = Counter(r["D7_preference"].strip() for r in dr if r["D7_preference"].strip())
    order = ["Feed", "Following", "No preference"]
    fig, ax = plt.subplots(figsize=(6, 3.6))
    vals = [pref[o] for o in order]
    ax.bar(["Feed (ranked)", "Following\n(newest first)", "No preference"], vals, color=[BLUE, ORANGE, GREY])
    for i, v in enumerate(vals):
        ax.text(i, v + 0.3, f"{v} ({pct(v, sum(vals)):.0f}%)", ha="center")
    ax.set_ylabel("Respondents")
    ax.set_ylim(0, max(vals) * 1.18)
    ax.set_title(f"Preferred list for finding study notes (D7, n={sum(vals)})")
    fig.text(0.99, -0.04, prov, ha="right", fontsize=8, color=GREY)
    save(fig, "06_d7_preference.png")

    # 7 role
    fig, ax = plt.subplots(figsize=(7, 3.2))
    roles = list(TASKS)
    vals = [d["roles"][r_] for r_ in roles]
    ax.barh([ROLE_LABEL[r_] for r_ in roles], vals, color=[BLUE, GREEN, ORANGE])
    for i, v in enumerate(vals):
        ax.text(v + 0.3, i, str(v), va="center")
    ax.invert_yaxis()
    ax.set_xlabel("Respondents")
    ax.set_title(f"Respondents by role during testing (n={d['n']})")
    fig.text(0.99, -0.06, prov, ha="right", fontsize=8, color=GREY)
    save(fig, "07_background_role.png")

    # 8 programme
    prog = Counter(r["B3a_programme"].strip() for r in rows if r["B3a_programme"].strip())
    items = prog.most_common()[::-1]
    fig, ax = plt.subplots(figsize=(7, 3.8))
    ax.barh([k for k, _ in items], [v for _, v in items], color=BLUE)
    for i, (_, v) in enumerate(items):
        ax.text(v + 0.15, i, str(v), va="center")
    ax.set_xlabel("Respondents")
    ax.set_title(f"Programme or field (n={sum(prog.values())})")
    fig.text(0.99, -0.06, prov, ha="right", fontsize=8, color=GREY)
    save(fig, "08_background_programme.png")
    print(f"Charts written to {out}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--charts", action="store_true", help="also write PNG charts (needs matplotlib)")
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    a = ap.parse_args()
    self_check()
    rows = load("respondents.csv")
    experts = load("experts.csv")
    d = collect(rows)
    report(rows, d, experts)
    if a.charts:
        charts(rows, d, a.out)


if __name__ == "__main__":
    main()
