# Activity diagram: Manage User Accounts (UC21)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Administrator"]
    start((Start))
    a1["Search by name or email"]
    a2["Choose Restrict, Suspend,<br/>Reinstate or Delete"]
    a3["Enter a reason and confirm"]
  end
  subgraph C["Client"]
    a4["List matching accounts with role,<br/>status and upheld reports"]
    a5["Show the new status"]
    a6["Show the error"]
  end
  subgraph S["Server"]
    d4{"Known action and<br/>reason up to 300 characters?"}
    d1{"Target exists, not an<br/>administrator or deleted?"}
    d2{"Action is delete?"}
    a7["Anonymise the account, hide its notes,<br/>remove its follows"]
    a8["Set the new account status"]
    a9["Record the action with admin and reason"]
    d3{"Suspend or delete?"}
    a10["Disconnect the user's sockets"]
    a11["Refuse with 400, 403, 404 or 409"]
  end
  e1(((End)))

  start --> a1 --> a4 --> a2 --> a3 --> d4
  d4 -- yes --> d1
  d4 -- no --> a11
  d1 -- no --> a11 --> a6 --> e1
  d1 -- yes --> d2
  d2 -- yes --> a7 --> a9
  d2 -- no --> a8 --> a9
  a9 --> d3
  d3 -- yes --> a10 --> a5
  d3 -- no --> a5
  a5 --> e1
```
