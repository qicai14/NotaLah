# Activity diagram: Annotate Note (UC23)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph User["Student / Lecturer"]
    start((Start))
    u1["Select text on a slide"]
    u2["Choose Annotate, type and post"]
  end
  subgraph Client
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
  end
  e1(((End)))
  start --> u1 --> d1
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
