# Activity diagram: Block User (UC25)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["User"]
    start((Start))
    d1{"Block or unblock?"}
    a1["Choose Block on a profile<br/>and confirm"]
    a2["Choose Unblock on the profile<br/>or in Edit profile"]
  end
  subgraph C["Client"]
    a3["Show the blocked view"]
    a4["Remove the block from the screen"]
    a5["Show the error"]
  end
  subgraph S["Server"]
    d3{"Target is self?"}
    d2{"Target exists and is<br/>not an administrator?"}
    a6["Store the block"]
    a7["Remove follows both ways, follow notices,<br/>pending collaboration requests and edit locks"]
    a8["Delete the block"]
    a9["Refuse with 400, 403 or 404"]
  end
  e1(((End)))

  start --> d1
  d1 -- block --> a1 --> d3
  d3 -- yes --> a9
  d3 -- no --> d2
  d2 -- yes --> a6 --> a7 --> a3 --> e1
  d2 -- no --> a9 --> a5 --> e1
  d1 -- unblock --> a2 --> a8 --> a4 --> e1
```
