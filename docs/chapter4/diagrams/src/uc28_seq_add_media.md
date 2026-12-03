# Sequence diagram: Add Media to Slide (UC28)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(MediaPanels)
  participant AR as assets routes
  participant DB@{ "type": "database" } as PostgreSQL
  participant W as video worker
  participant UR as unsplash routes<br/>and service
  participant X as Unsplash API

  alt image
    U->>C: Choose an image file
    C->>AR: POST /api/assets/images (cookie, header, file)
    alt refused (session, uploads off, rate, size, type or storage)
      AR-->>C: 400, 401, 403, 413, 429, 503 or 507
      C-->>U: Show why it failed
    else accepted
      AR->>AR: Re-encode to WebP and store the file
      AR->>DB: INSERT "ASSET_T" within the user quota
      AR-->>C: 201 {asset}
      C-->>U: Place the image on the slide
    end
  else video
    U->>C: Choose a video file
    C->>AR: POST /api/assets/videos (cookie, header, file)
    alt refused (session, uploads off, rate, size, type, storage or video check)
      AR-->>C: 400, 401, 403, 413, 429, 503 or 507
      C-->>U: Show why it failed
    else passes the ffprobe check
      AR->>AR: Store the original file
      AR->>DB: INSERT "ASSET_T" processing and "VIDEO_JOB_T"
      AR->>W: wakeVideoWorker()
      AR-->>C: 202 {asset}
      C-->>U: Place the video as processing
      par worker processes the job
        W->>DB: Claim the job in "VIDEO_JOB_T"
        W->>W: Run ffmpeg, make MP4 and poster
        W->>DB: Set "ASSET_T" ready or failed
      and client polls
        loop every 4 s while processing
          C->>AR: GET /api/assets/{id}
          AR-->>C: 200 {asset status}
        end
      end
      C-->>U: Show the video as ready or failed
    end
  else stock photo
    U->>C: Search Unsplash
    C->>UR: GET /api/unsplash/search?q=
    alt signed out, not configured, rate limited or unavailable
      UR-->>C: 400, 401, 429 or 503
      C-->>U: Show why it failed
    else available
      UR->>X: Search photos unless cached
      UR-->>C: 200 {results with author credit}
      U->>C: Pick a photo
      C-->>U: Place it with the credit
      C->>UR: POST /api/unsplash/{photoId}/download
      UR->>X: Report the download
    end
  end
```
