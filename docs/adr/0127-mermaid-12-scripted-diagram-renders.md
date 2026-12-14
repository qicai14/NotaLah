# 0127 - Diagrams rendered by script with Mermaid 12 (14 Dec 2026)

- **Context:** Chapter 4 diagrams were rendered by hand on mermaid.live with curved edges and overlapped labels.
- **Decision:** `scripts/render-diagrams.mjs` renders every source with Mermaid 12 (ELK layout, orthogonal edges) and
  `scripts/check-diagrams.mjs` checks labels and print size. `mermaid` is a root devDependency.
- **Alternatives:** Mermaid 11 with `@mermaid-js/layout-elk` (put the Start lane in the middle or at the bottom of most
  activity diagrams; 12 keeps it on top in 31 of 32); dagre with step curves (routes cross labels); `usecase-beta`
  for the use case diagram (proper UML actors, but about half the printed text size of the flowchart).
- **Consequences:** text under 8 pt on the report page is waived, with reasons, in `chapter4/diagrams/waivers.json`.
- **Reversibility:** High: the sources stay plain Mermaid text.
