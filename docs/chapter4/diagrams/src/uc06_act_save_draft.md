# Activity diagram: Save Draft (UC06)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph User["Student / Lecturer"]
    start((Start))
    u1["Edit a draft or choose Save draft"]
    d5{"Resume<br/>later?"}
    u2["Open Drafts and select the draft"]
  end
  subgraph Client
    c1["Send the draft 2 s after a change, at most 10 s,<br/>on tab hide, on leaving or on Save draft"]
    c2["Show Saved"]
    c3["Show Not saved and keep the content"]
    c4["Stop autosave and keep<br/>a copy on this device"]
    c5["Stop autosave and offer<br/>Reload or Keep mine"]
    c6["Reopen the draft in the editor"]
  end
  subgraph Server
    d1{"Session, access and<br/>fields valid?"}
    s0["Return 400, 401, 403 or 404"]
    d2{"Note already<br/>exists?"}
    s1["Insert a new draft"]
    d3{"Locked by<br/>another editor?"}
    d4{"Changed since<br/>loaded?"}
    s2["Replace the draft in one transaction"]
    s3["Return the draft list and the note"]
  end
  e1(((End)))
  start --> u1 --> c1 --> d1
  d1 -- no --> s0 --> c3 --> e1
  d1 -- yes --> d2
  d2 -- no --> s1 --> c2
  d2 -- yes --> d3
  d3 -- "yes, 423" --> c4 --> e1
  d3 -- no --> d4
  d4 -- "yes, 409" --> c5 --> e1
  d4 -- no --> s2 --> c2
  c2 --> d5
  d5 -- no --> e1
  d5 -- yes --> u2 --> s3 --> c6 --> e1
```
