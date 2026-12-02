# Activity diagram: Manage Group Chat (UC18)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Member or Owner"]
    start((Start))
    d1{"Create a group or<br/>manage one?"}
    a1["Enter a name and pick<br/>at least two friends"]
    d2{"Which change?"}
  end
  subgraph C["Client"]
    a2["Open the new or updated group"]
    a3["Show the error"]
  end
  subgraph S["Server"]
    d3{"All are friends of the creator<br/>and no block among them?"}
    a4["Create the group, creator is owner"]
    d4{"Allowed? Rename by owner,<br/>add own friend, free of blocks, under 30"}
    a5["Save the new name or member"]
    d5{"Leaving, or owner<br/>removing a member?"}
    a6["Remove the member, pass ownership<br/>or delete an empty group"]
    a7["After commit, update socket rooms<br/>and emit the change"]
    a8["Refuse with 400, 403, 404 or 409"]
  end
  e1(((End)))

  start --> d1
  d1 -- create --> a1 --> d3
  d3 -- yes --> a4 --> a7
  d3 -- no --> a8
  d1 -- manage --> d2
  d2 -- "rename or add" --> d4
  d4 -- yes --> a5 --> a7
  d4 -- no --> a8
  d2 -- "remove or leave" --> d5
  d5 -- yes --> a6 --> a7
  d5 -- no --> a8
  a7 --> a2 --> e1
  a8 --> a3 --> e1
```
