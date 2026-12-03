# Activity diagram: Share Note and Collaborate (UC26)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph Owner
    start((Start))
    d1{"Invite, link or<br/>request?"}
    u1["Search a person and pick a role"]
    u2["Create a view or edit link"]
    d6{"Approve the<br/>request?"}
  end
  subgraph Other["Other user"]
    p1["Open the share link"]
    p2["Choose Join as editor"]
    p3["Request to collaborate on a note"]
    p4["Open the note in the editor"]
  end
  subgraph Client
    c1["Show the note read only"]
    c2["Ask the user to log in"]
    c3["Show that the link does not work"]
    c4["Stay read only and retry"]
    c5["Show Saved or the conflict"]
  end
  subgraph Server
    s1["Store only the hash of a new token"]
    d2{"Link active?"}
    d3{"View or edit<br/>link?"}
    d4{"Logged in?"}
    s2["Store a request and notify the owner"]
    s3["Add the collaborator with the role"]
    s4["Decline and notify the requester"]
    d7{"Edit role?"}
    d8{"Edit lock free?"}
    s5["Save if unchanged since loaded"]
  end
  e1(((End)))
  start --> d1
  d1 -- invite --> u1 --> s3
  d1 -- link --> u2 --> s1 --> p1 --> d2
  d2 -- no --> c3 --> e1
  d2 -- yes --> d3
  d3 -- view --> c1
  d3 -- edit --> d4
  d4 -- no --> c2 --> e1
  d4 -- yes --> p2 --> s3
  d1 -- request --> p3 --> s2 --> d6
  d6 -- no --> s4 --> e1
  d6 -- yes --> s3
  s3 --> d7
  d7 -- no --> c1 --> e1
  d7 -- yes --> p4 --> d8
  d8 -- no --> c4 --> e1
  d8 -- yes --> s5 --> c5 --> e1
```
