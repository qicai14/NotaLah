# Activity diagram: Publish Note (UC07)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph Author["Student / Lecturer"]
    start((Start))
    u1["Choose Publish on a draft"]
    d1{"Public, Friends only<br/>or private draft?"}
  end
  subgraph Client
    c1["Show three equal visibility options"]
    c2["Save as draft (UC06)"]
    d2{"Editor locked by<br/>a co-author?"}
    c3["Request publishing of<br/>the last saved version"]
    c4["Save the editor content as published,<br/>with any AI token"]
    c5["Show what is missing or<br/>why it was refused"]
    c6["Open the published note"]
  end
  subgraph Server
    d3{"Session valid, account<br/>active and allowed?"}
    s1["Return 401, 403 or 404"]
    d4{"Required content<br/>complete and valid?"}
    s2["Return 400 with the errors"]
    d5{"Locked or changed<br/>meanwhile?"}
    s3["Return 409 or 423"]
    s4["Store as published with visibility and time,<br/>blank slides removed"]
  end
  e1(((End)))
  start --> u1 --> c1 --> d1
  d1 -- "private draft" --> c2 --> e1
  d1 -- "public or friends" --> d2
  d2 -- yes --> c3 --> d3
  d2 -- no --> c4 --> d3
  d3 -- no --> s1 --> c5
  d3 -- yes --> d4
  d4 -- no --> s2 --> c5
  d4 -- yes --> d5
  d5 -- yes --> s3 --> c5
  d5 -- no --> s4 --> c6
  c5 --> e1
  c6 --> e1
```
