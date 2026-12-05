# Activity diagram: Add Background Audio (UC29)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph User["Student / Lecturer"]
    start((Start))
    u1["Open the Music panel<br/>(popular tracks are requested)"]
    u2["Pick a genre or mood,<br/>or search for a track"]
    u3["Preview, choose Use and set the volume"]
  end
  subgraph Client
    d1{"Deck contains<br/>a video?"}
    c1["Disable the panel and explain"]
    c2["Show the error"]
    c3["List the tracks"]
    c4["Save the note with track id and volume"]
    c5["Show the result of the save"]
  end
  subgraph Server
    d2{"Signed in, within limits<br/>and query valid?"}
    s0["Return 400, 401 or 429"]
    d3{"List<br/>cached?"}
    d4{"Jamendo configured,<br/>under cap and answering?"}
    s1["Return 502 or 503"]
    s2["Return Creative Commons tracks"]
    d5{"Track lookup<br/>result?"}
    s3["Store the track with title,<br/>artist and licence"]
    s4["Store the track without new details"]
    s5["Return 400 unknown track"]
  end
  e1(((End)))
  start --> u1 --> d1
  d1 -- yes --> c1 --> e1
  d1 -- no --> u2 --> d2
  d2 -- no --> s0 --> c2
  d2 -- yes --> d3
  d3 -- yes --> s2
  d3 -- no --> d4
  d4 -- no --> s1 --> c2 --> e1
  d4 -- yes --> s2
  s2 --> c3 --> u3 --> c4 --> d5
  d5 -- found --> s3 --> c5
  d5 -- "Jamendo unavailable" --> s4 --> c5
  d5 -- unknown --> s5 --> c5
  c5 --> e1
```
