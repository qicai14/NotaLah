# Activity diagram: Annotate Note (UC23)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph User["Student / Lecturer"]
    start((Start))
    d0{"Which action?"}
    u1["Select text on a slide"]
    u3["Choose Delete, Turn annotations on or off,<br/>or Report on an annotation"]
    u2["Choose Annotate, type and post"]
  end
  subgraph Client
    g1{"Signed in?"}
    g2["Offer log in"]
    c5["Send the request"]
    c6["Show the result"]
    d1{"At most 300<br/>characters selected?"}
    c1["Disable Annotate and show the limit"]
    d2{"Annotation 1 to<br/>500 characters?"}
    c2["Show the limit"]
    c3["Show the refusal"]
    c4["Highlight the text and<br/>list the annotation"]
  end
  subgraph Server
    d3{"Session valid, account active<br/>and note visible?"}
    d4{"Annotations<br/>on?"}
    d5{"Fields valid and element<br/>is text on that slide?"}
    d6{"Fewer than 500<br/>annotations?"}
    s0["Return 400, 401, 403, 404 or 409"]
    s1["Store the annotation"]
    d7{"Author is another user<br/>and not blocked?"}
    s2["Store a notification and push it live"]
    s3["Return 201"]
    d8{"Allowed? Delete by the writer or the note's author,<br/>switch by the owner, report not own and once"}
    s4["Delete the annotation, flip the setting<br/>or store the report for UC20, return 200, 201 or 204"]
    s5["Return 400, 401, 403, 404 or 409"]
  end
  e1(((End)))
  start --> d0
  d0 -- annotate --> g1
  g1 -- no --> g2 --> e1
  g1 -- yes --> u1 --> d1
  d0 -- "delete, switch or report" --> u3 --> c5 --> d8
  d8 -- yes --> s4 --> c6 --> e1
  d8 -- no --> s5 --> c3
  d0 -- "read" --> c6
  d1 -- no --> c1 --> e1
  d1 -- yes --> u2 --> d2
  d2 -- no --> c2 --> u2
  d2 -- yes --> d3
  d3 -- no --> s0
  d3 -- yes --> d4
  d4 -- no --> s0
  d4 -- yes --> d5
  d5 -- no --> s0
  d5 -- yes --> d6
  d6 -- no --> s0
  s0 --> c3 --> e1
  d6 -- yes --> s1 --> d7
  d7 -- yes --> s2 --> s3
  d7 -- no --> s3
  s3 --> c4 --> e1
```
