# Activity diagram: Comment on Note (UC11)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Student / Lecturer"]
    start((Start))
    a1[Open the comments of a note]
    a5["Write text, optionally pick a slide or Reply"]
    d6{"Types @ to mention?"}
    a6[Pick a person from the list]
  end
  subgraph C["Client"]
    a3["Show comments, lecturer comments pinned first"]
    d1{"Signed in?"}
    a4[Offer log in]
    d2{"Text of 1 to 1,000 characters?"}
    a7[Show the length error]
    a8["POST /api/notes/:id/comments"]
    a10[Show the error message]
    a14[Clear the box and reload comments]
    e1(((End)))
    e2(((End)))
    e3(((End)))
    e4(((End)))
  end
  subgraph S["Server"]
    d7{"Note visible to viewer?"}
    d3{"Session valid, account active, note visible?"}
    d4{"Body, slide, parent and mentions valid?"}
    a9["Reply 400, 401, 403 or 404"]
    a11["Store the comment or one-level reply and its interaction"]
    d5{"Any mention allowed to be notified?"}
    a12[Store a mention notification and push it live]
    a13[Reply 201]
  end
  start --> a1 --> d7
  d7 -- no --> a9
  d7 -- yes --> a3 --> d1
  d1 -- no --> a4 --> e1
  d1 -- yes --> a5 --> d6
  d6 -- yes --> a6 --> d2
  d6 -- no --> d2
  d2 -- no --> a7 --> e2
  d2 -- yes --> a8 --> d3
  d3 -- no --> a9
  d3 -- yes --> d4
  d4 -- no --> a9
  a9 --> a10 --> e3
  d4 -- yes --> a11 --> d5
  d5 -- yes --> a12 --> a13
  d5 -- no --> a13
  a13 --> a14 --> e4
```
