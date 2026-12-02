# Activity diagram: Browse Ranked Feed (UC09)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Guest / Student / Lecturer"]
    start((Start))
    a1["Open the Feed (guest: Browse as guest)"]
  end
  subgraph C["Client"]
    a2[Request one page for the chosen tab]
    d6{"Request succeeds?"}
    a12[Show the error with Try again]
    d4{"Any notes to show?"}
    a7[Show the empty feed message]
    a8[Show full-height note cards]
    d5{"Why this note selected on a ranked card?"}
    a9[Show each score times its weight]
    d7{"Signed in and card half visible for 1 s?"}
    a10["POST /api/notes/:id/view"]
    d9{"Near the end and more pages?"}
    e1(((End)))
    e2(((End)))
    e3(((End)))
  end
  subgraph S["Server"]
    d1{"Following tab (signed in only)?"}
    a3["Select followed authors' notes, newest first"]
    d3{"Ranking already stored for this asOf?"}
    a4["Score S from E, R, V, M (guest M = 0), sort, store"]
    a5[Read the page slice and load its notes]
    d8{"Visible note, not own, no view in 30 minutes?"}
    a11[Record a view interaction]
  end
  start --> a1 --> a2 --> d1
  d1 -- yes --> a3 --> d6
  d1 -- no --> d3
  d3 -- no --> a4 --> a5
  d3 -- yes --> a5
  a5 --> d6
  d6 -- no --> a12 --> e1
  d6 -- yes --> d4
  d4 -- no --> a7 --> e2
  d4 -- yes --> a8 --> d5
  d5 -- yes --> a9 --> d7
  d5 -- no --> d7
  d7 -- yes --> a10 --> d8
  d7 -- no --> d9
  d8 -- yes --> a11 --> d9
  d8 -- no --> d9
  d9 -- yes --> a2
  d9 -- no --> e3
```
