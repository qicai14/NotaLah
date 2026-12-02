# Activity diagram: Report Note (UC12)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Student / Lecturer"]
    start((Start))
    a1[Select Report in the More menu]
    a5["Choose a reason, add optional details, send"]
  end
  subgraph C["Client"]
    d1{"Signed in?"}
    a2[Show the log in or register sheet]
    d2{"Approved lecturer?"}
    a3[Offer four common reasons plus plagiarism and copyright]
    a4[Offer four common reasons]
    d3{"Reason chosen and details within 500?"}
    a6[Show the form error]
    a7["POST /api/notes/:id/report"]
    a9[Show the error message]
    a11[Confirm the report was sent]
    e1(((End)))
    e2(((End)))
    e3(((End)))
    e4(((End)))
  end
  subgraph S["Server"]
    d4{"Session valid, account active, note visible?"}
    d5{"Input valid and not own note?"}
    d6{"Lecturer reason from a non-approved lecturer?"}
    d7{"Open report by this user already?"}
    a8["Reply 400, 401, 403, 404 or 409"]
    a10["Store the report, reply 201"]
  end
  start --> a1 --> d1
  d1 -- no --> a2 --> e1
  d1 -- yes --> d2
  d2 -- yes --> a3 --> a5
  d2 -- no --> a4 --> a5
  a5 --> d3
  d3 -- no --> a6 --> e2
  d3 -- yes --> a7 --> d4
  d4 -- no --> a8
  d4 -- yes --> d5
  d5 -- no --> a8
  d5 -- yes --> d6
  d6 -- yes --> a8
  d6 -- no --> d7
  d7 -- yes --> a8
  a8 --> a9 --> e3
  d7 -- no --> a10 --> a11 --> e4
```
