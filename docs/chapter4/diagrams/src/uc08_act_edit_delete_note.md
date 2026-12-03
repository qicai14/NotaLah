# Activity diagram: Edit or Delete Own Note (UC08)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph Author["Author or edit co-author"]
    start((Start))
    d1{"Edit or<br/>delete?"}
    u1["Open Edit on a published note,<br/>change it and choose Update"]
    u2["Author chooses Delete<br/>on a draft in Drafts"]
    d5{"Confirm?"}
  end
  subgraph Client
    c1["Send the changed note with its visibility"]
    c2["Show the error, lock<br/>or conflict message"]
    c3["Open the updated note"]
    c4["Remove the draft from the list"]
    c5["Show the error"]
  end
  subgraph Server
    d2{"Session, access and<br/>fields valid?"}
    d3{"Locked or changed<br/>elsewhere?"}
    s1["Replace the note in one transaction"]
    d4{"Any Super Like older than<br/>the last content edit?"}
    s2["Older Super Likes stop counting,<br/>notify those lecturers"]
    d6{"Signed in<br/>and owner?"}
    s3["Mark the note deleted"]
    s4["Return 401, 403 or 404"]
  end
  e1(((End)))
  start --> d1
  d1 -- edit --> u1 --> c1 --> d2
  d2 -- no --> c2
  d2 -- yes --> d3
  d3 -- yes --> c2 --> e1
  d3 -- no --> s1 --> d4
  d4 -- yes --> s2 --> c3
  d4 -- no --> c3
  c3 --> e1
  d1 -- delete --> u2 --> d5
  d5 -- no --> e1
  d5 -- yes --> d6
  d6 -- no --> s4 --> c5 --> e1
  d6 -- yes --> s3 --> c4 --> e1
```
