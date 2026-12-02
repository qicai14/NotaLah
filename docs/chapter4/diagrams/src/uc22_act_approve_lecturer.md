# Activity diagram: Approve Lecturer Account (UC22)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Administrator"]
    start((Start))
    a1["Open Lecturer applications"]
    a2["Check the applicant's details"]
    d1{"Approve?"}
    a3["Enter a rejection reason"]
  end
  subgraph C["Client"]
    a4["List pending applications"]
    a5["Remove the application and show the result"]
    a6["Show the error"]
  end
  subgraph S["Server"]
    d4{"Reason valid?<br/>Required to reject"}
    d2{"Application still<br/>pending and active?"}
    d3{"Decision is approve?"}
    a7["Set role lecturer, status approved"]
    a8["Set role student, status rejected"]
    a9["Record the decision and<br/>notify the applicant"]
    a10["Refuse with 400 or 404"]
  end
  e1(((End)))

  start --> a1 --> a4 --> a2 --> d1
  d1 -- yes --> d4
  d1 -- no --> a3 --> d4
  d4 -- yes --> d2
  d4 -- no --> a10
  d2 -- no --> a10 --> a6 --> e1
  d2 -- yes --> d3
  d3 -- yes --> a7 --> a9
  d3 -- no --> a8 --> a9
  a9 --> a5 --> e1
```
