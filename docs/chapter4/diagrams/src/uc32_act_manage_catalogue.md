# Activity diagram: Manage Academic Catalogue (UC32)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Administrator"]
    start((Start))
    d1{"Modules or<br/>academic terms?"}
    a1["Add or rename a module<br/>on the Modules page"]
    a2["Add, replace or delete a term<br/>through the admin API"]
  end
  subgraph C["Client"]
    a3["Update the module list"]
    a4["Show the field or error message"]
  end
  subgraph S["Server"]
    d2{"Module input valid?"}
    d6{"Code unique, or<br/>module found?"}
    a5["Insert or update the module"]
    d3{"Delete a term?"}
    d4{"Term found?"}
    a6["Delete the term"]
    d5{"Name and dates valid?"}
    d7{"Name unique and,<br/>for a replace, term found?"}
    a7["Insert or replace the term"]
    a8["Refuse with 400, 404 or 409"]
    a9["Return the result"]
  end
  e1(((End)))

  start --> d1
  d1 -- modules --> a1 --> d2
  d2 -- yes --> d6
  d2 -- no --> a8
  d6 -- yes --> a5 --> a3 --> e1
  d6 -- no --> a8
  d1 -- terms --> a2 --> d3
  d3 -- yes --> d4
  d4 -- yes --> a6 --> a9
  d4 -- no --> a8
  d3 -- no --> d5
  d5 -- yes --> d7
  d5 -- no --> a8
  d7 -- yes --> a7 --> a9
  d7 -- no --> a8
  a8 --> a4 --> e1
  a9 --> e1
```
