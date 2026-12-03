# Activity diagram: Improve Text with AI (UC31)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph User["Student / Lecturer"]
    start((Start))
    u1["Select a text box and open AI help<br/>(offered only when AI is available)"]
    u2["Choose Rewrite clearer, Shorten or Quiz me"]
  end
  subgraph Client
    d1{"Box text 1 to<br/>2000 characters?"}
    c1["Show the limit"]
    c2["Show the error"]
    d6{"Box unchanged and<br/>result fits?"}
    d7{"Quiz?"}
    c3["Add a quiz slide"]
    c4["Replace the box text"]
    c5["Keep the AI token so the next save<br/>applies the AI-assisted label"]
  end
  subgraph Server
    d2{"AI on, session, account<br/>and input valid?"}
    d3{"Within request<br/>limits?"}
    d4{"Within user and app<br/>usage caps?"}
    d5{"Provider reply<br/>received and valid?"}
    s0["Return 400, 401, 403, 404,<br/>422, 429, 502 or 503"]
    s1["Return the result and a signed AI token"]
  end
  e1(((End)))
  start --> u1 --> u2 --> d1
  d1 -- no --> c1 --> e1
  d1 -- yes --> d2
  d2 -- no --> s0
  d2 -- yes --> d3
  d3 -- no --> s0
  d3 -- yes --> d4
  d4 -- no --> s0
  d4 -- yes --> d5
  d5 -- no --> s0
  s0 --> c2 --> e1
  d5 -- yes --> s1 --> d6
  d6 -- no --> c2
  d6 -- yes --> d7
  d7 -- yes --> c3 --> c5
  d7 -- no --> c4 --> c5
  c5 --> e1
```
