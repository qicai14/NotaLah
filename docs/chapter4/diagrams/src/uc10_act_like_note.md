# Activity diagram: Like Note (UC10)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Student / Lecturer"]
    start((Start))
    a1[Select the Like icon]
  end
  subgraph C["Client"]
    d1{"Signed in?"}
    a2[Show the log in or register sheet]
    d2{"Note already liked?"}
    a3["DELETE /api/notes/:id/like"]
    a4["POST /api/notes/:id/like"]
    a10[Show the error or open login]
    a11[Update the icon and like count]
    e1(((End)))
    e2(((End)))
    e3(((End)))
  end
  subgraph S["Server"]
    d6{"Session valid?"}
    a5[Delete the like row]
    d3{"Session valid and account active?"}
    d4{"Note published and visible?"}
    a6[Insert the like if not present]
    d5{"New like by someone other than author or co-editor?"}
    a7[Record a like interaction]
    a8[Reply with the like count]
    a9["Reply 401, 403 or 404"]
  end
  start --> a1 --> d1
  d1 -- no --> a2 --> e1
  d1 -- yes --> d2
  d2 -- yes --> a3 --> d6
  d6 -- yes --> a5 --> a8
  d6 -- no --> a9
  d2 -- no --> a4 --> d3
  d3 -- no --> a9
  d3 -- yes --> d4
  d4 -- no --> a9
  d4 -- yes --> a6 --> d5
  d5 -- yes --> a7 --> a8
  d5 -- no --> a8
  a9 --> a10 --> e2
  a8 --> a11 --> e3
```
