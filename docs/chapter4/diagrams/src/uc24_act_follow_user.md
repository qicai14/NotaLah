# Activity diagram: Follow User (UC24)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["User"]
    start((Start))
    a1["Open another user's profile"]
    a2["Press the follow button"]
  end
  subgraph C["Client"]
    d1{"Already following?"}
    a3["Send follow"]
    a4["Send unfollow"]
    a5["Show the new follow state"]
    a6["Show the error"]
  end
  subgraph S["Server"]
    d4{"Active account<br/>and not self?"}
    d2{"Target visible<br/>and no block?"}
    d3{"New follow?"}
    a7["Store the follow and<br/>notify the target"]
    a8["Keep the existing follow"]
    a9["Delete the follow; a hidden target gives<br/>204, or 404 if none existed"]
    a10["Return counts, follow flags<br/>and friend status"]
    a11["Refuse with 400, 401, 403 or 404"]
  end
  e1(((End)))

  start --> a1 --> a2 --> d1
  d1 -- no --> a3 --> d4
  d4 -- yes --> d2
  d4 -- no --> a11
  d2 -- no --> a11 --> a6 --> e1
  d2 -- yes --> d3
  d3 -- yes --> a7 --> a10
  d3 -- no --> a8 --> a10
  d1 -- yes --> a4 --> a9 --> a10
  a10 --> a5 --> e1
```
