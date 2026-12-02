# Activity diagram: Search Content (UC14)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Guest / Student / Lecturer / Administrator"]
    start((Start))
    a1[Type a query and choose a tab]
    d7{"Set note filters?"}
    a3["Choose lecturer content, term or dates, module"]
  end
  subgraph C["Client"]
    d1{"Query blank?"}
    a2["Show the search hint, send nothing"]
    a4["GET /api/search"]
    a5[Show the error with Clear filters or Try again]
    d5{"Any results?"}
    a12[Show No results and how to widen]
    a13[Show results]
    d6{"Load more selected?"}
    e1(((End)))
    e2(((End)))
    e3(((End)))
    e4(((End)))
  end
  subgraph S["Server"]
    d2{"Parameters valid and term exists?"}
    d3{"People, Hashtags or Modules tab?"}
    a6["Match people, hashtags or modules"]
    a7["Match notes with filters, rank by text, engagement and validation"]
    d4{"Top tab first page?"}
    a8["Add up to 3 people, hashtags and modules"]
    a9[Reply with the page and next cursor]
  end
  start --> a1 --> d1
  d1 -- yes --> a2 --> e1
  d1 -- no --> d7
  d7 -- yes --> a3 --> a4
  d7 -- no --> a4
  a4 --> d2
  d2 -- no --> a5 --> e2
  d2 -- yes --> d3
  d3 -- yes --> a6 --> a9
  d3 -- no --> a7 --> d4
  d4 -- yes --> a8 --> a9
  d4 -- no --> a9
  a9 --> d5
  d5 -- no --> a12 --> e3
  d5 -- yes --> a13 --> d6
  d6 -- yes --> a4
  d6 -- no --> e4
```
