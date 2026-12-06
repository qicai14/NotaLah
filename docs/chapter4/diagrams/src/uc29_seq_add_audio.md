# Sequence diagram: Add Background Audio (UC29)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(MusicPanel)
  participant MR as music routes
  participant MS as music service
  participant NR as notes routes
  participant DB@{ "type": "database" } as PostgreSQL
  participant J as Jamendo API

  U->>C: Open the Music panel
  alt deck contains a video
    C-->>U: Panel disabled with the reason
  else no video
    Note over C: Popular tracks are requested as soon as the panel opens
    U->>C: Pick a genre or mood, or search for a track
    C->>MR: GET /api/music/search?q=&tag=&instrumental=&page=
    MR->>MR: requireAuth, minute and daily limits, validate
    alt signed out, over a limit or bad query
      MR-->>C: 400, 401 or 429
      C-->>U: Show the error
    else accepted
      MR->>MS: searchTracks({q, tag}, instrumental, page)
      opt list not cached
        MS->>DB: Count the call in "USAGE_COUNTER_T" under the cap
        MS->>J: Search tracks
      end
      alt not configured, cap reached or Jamendo fails
        MR-->>C: 502 or 503
        C-->>U: Show the error
      else results
        MR-->>C: 200 {results}
        C-->>U: List the tracks
        U->>C: Preview, choose Use and set the volume
        C->>NR: Save note (POST or PUT /api/notes)<br/>{music: {trackId, volume}}
        NR->>MS: lookupTrack(trackId) if new or untitled
        Note over NR,MS: A track from a recent search is served from server memory with no Jamendo call, otherwise one Jamendo call is spent from the user's daily allowance
        MS-->>NR: Track, no track or unavailable
        alt track found
          NR->>DB: Write "POST_T" music id, volume and details
          NR-->>C: 200 or 201
        else Jamendo unavailable, or a stored track Jamendo no longer knows
          NR->>DB: Write "POST_T" without new details (an unknown stored track is dropped silently)
          NR-->>C: 200 or 201
        else unknown new track
          NR-->>C: 400 Unknown music track
        end
        C-->>U: Show the result of the save
      end
    end
  end
```
