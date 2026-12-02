# Activity diagram: Add Media to Slide (UC28)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph User["Student / Lecturer"]
    start((Start))
    d1{"Image, video or<br/>stock photo?"}
    u1["Choose an image file"]
    u2["Choose a video file"]
    u3["Search Unsplash"]
    u4["Pick a photo"]
  end
  subgraph Client
    c1["Place the image on the slide"]
    c2["Show why it failed"]
    c3["Place the video as processing and poll"]
    c4["Show the video as ready or failed"]
    c5["Place the photo with its credit<br/>and report the download"]
  end
  subgraph Server
    d2{"Image upload<br/>accepted?"}
    s1["Re-encode to WebP and store"]
    d3{"Video upload<br/>accepted?"}
    s2["Store the original, queue a job,<br/>return 202"]
    s3["Worker claims the job and runs ffmpeg"]
    d4{"Processing<br/>succeeds?"}
    d5{"Worth a<br/>retry?"}
    s4["Mark the asset ready"]
    s5["Mark the asset failed"]
    d6{"Unsplash search<br/>available?"}
    s6["Return photos"]
  end
  e1(((End)))
  start --> d1
  d1 -- image --> u1 --> d2
  d2 -- no --> c2
  d2 -- yes --> s1 --> c1 --> e1
  d1 -- video --> u2 --> d3
  d3 -- no --> c2
  d3 -- yes --> s2 --> c3 --> s3 --> d4
  d4 -- yes --> s4 --> c4
  d4 -- no --> d5
  d5 -- yes --> s3
  d5 -- no --> s5 --> c4 --> e1
  d1 -- "stock photo" --> u3 --> d6
  d6 -- no --> c2
  d6 -- yes --> s6 --> u4 --> c5 --> e1
  c2 --> e1
```
