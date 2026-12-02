# Activity diagram: Bookmark Note (UC13)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Student / Lecturer"]
    start((Start))
    a1[Select Save on a note]
  end
  subgraph C["Client"]
    d1{"Signed in?"}
    a2[Show the log in or register sheet]
    d2{"Note already saved?"}
    a3["DELETE /api/notes/:id/bookmark"]
    a4["POST /api/notes/:id/bookmark"]
    a8[Show the error or open login]
    a9[Update the Save icon]
    d5{"Open the Saved list?"}
    a11["Show saved notes, newest first"]
    e1(((End)))
    e2(((End)))
    e3(((End)))
    e4(((End)))
  end
  subgraph S["Server"]
    d6{"Session valid?"}
    a5[Delete the bookmark]
    d3{"Session valid and account active?"}
    d4{"Note published and visible?"}
    a6[Insert the bookmark if not present]
    a7["Reply 401, 403 or 404"]
    a10[Select bookmarks that are still published and visible]
  end
  start --> a1 --> d1
  d1 -- no --> a2 --> e1
  d1 -- yes --> d2
  d2 -- yes --> a3 --> d6
  d6 -- yes --> a5 --> a9
  d6 -- no --> a7
  d2 -- no --> a4 --> d3
  d3 -- no --> a7
  d3 -- yes --> d4
  d4 -- no --> a7
  d4 -- yes --> a6 --> a9
  a7 --> a8 --> e2
  a9 --> d5
  d5 -- no --> e3
  d5 -- yes --> a10 --> a11 --> e4
```
