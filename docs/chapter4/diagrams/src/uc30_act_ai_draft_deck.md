# Activity diagram: Draft Deck with AI (UC30)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph User["Student / Lecturer"]
    start((Start))
    u1["Choose Draft slides from text"]
    d1{"Import a<br/>file?"}
    u2["Paste or check the text and send"]
  end
  subgraph Client
    d2{"File readable<br/>in the browser?"}
    c1["Show the file message"]
    c2["Fill the text box with the file text"]
    c3["Show the error"]
    c4["Insert the slides after the current one<br/>and keep the AI token"]
    c5["Save the note with the AI token and<br/>show the AI-assisted label"]
  end
  subgraph Server
    d3{"AI on, session, account<br/>and text valid?"}
    d4{"Within request<br/>limits?"}
    d5{"Within user and app<br/>usage caps?"}
    d6{"Provider<br/>answers?"}
    d7{"Outline<br/>valid?"}
    d8{"First<br/>attempt?"}
    s0["Return 400, 401, 403, 404,<br/>422, 429, 502 or 503"]
    s1["Return the outline and a signed AI token"]
    s2["Verify the token and mark the note"]
  end
  e1(((End)))
  start --> u1 --> d1
  d1 -- yes --> d2
  d2 -- no --> c1 --> u2
  d2 -- yes --> c2 --> u2
  d1 -- no --> u2
  u2 --> d3
  d3 -- no --> s0
  d3 -- yes --> d4
  d4 -- no --> s0
  d4 -- yes --> d5
  d5 -- no --> s0
  d5 -- yes --> d6
  d6 -- no --> s0
  d6 -- yes --> d7
  d7 -- yes --> s1 --> c4 --> s2 --> c5 --> e1
  d7 -- no --> d8
  d8 -- yes --> d5
  d8 -- no --> s0
  s0 --> c3 --> e1
```
