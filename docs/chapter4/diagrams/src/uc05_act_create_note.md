# Activity diagram: Create Slide Note (UC05)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph User["Student / Lecturer"]
    start((Start))
    u1["Choose Create Note"]
    u2["Enter a title, pick a theme, write, add,<br/>reorder or remove slides"]
    u3["Optionally choose a module and type a hashtag"]
  end
  subgraph Client
    c1["Open the editor with one blank slide<br/>and load the module list"]
    d1{"Hashtag accepted?"}
    c2["Show why the hashtag was refused"]
    c3["Add the hashtag"]
    c4["Autosave sends the new draft<br/>2 s after the last change"]
    c5["Move to the note's edit address<br/>and show Saved"]
    c6["Show Not saved or end the session"]
  end
  subgraph Server
    d2{"Header, limit, session<br/>and account valid?"}
    d3{"Fields, module<br/>and media valid?"}
    s1["Insert note, slides and hashtags<br/>in one transaction"]
    s2["Return 401, 403 or 429"]
    s3["Return 400 with the errors"]
  end
  e1(((End)))
  start --> u1 --> c1 --> u2 --> u3 --> d1
  u2 -- "any change" --> c4
  d1 -- no --> c2 --> u3
  d1 -- yes --> c3 --> c4 --> d2
  d2 -- no --> s2 --> c6
  d2 -- yes --> d3
  d3 -- no --> s3 --> c6
  d3 -- yes --> s1 --> c5
  c5 --> e1
  c6 --> e1
```
