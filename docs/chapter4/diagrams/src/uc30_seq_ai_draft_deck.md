# Sequence diagram: Draft Deck with AI (UC30)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(DraftFromText, FileImport)
  participant AR as ai routes
  participant SV as ai service<br/>and provider
  participant DB@{ "type": "database" } as PostgreSQL
  participant X as AI provider API
  participant NR as notes routes

  U->>C: Choose Draft slides from text
  opt import a file
    U->>C: Choose a .txt, .md, .docx or .pdf file
    alt readable in the browser
      C-->>U: Fill the text box
    else unsupported, too large or empty
      C-->>U: Show the file message
    end
  end
  U->>C: Check the text and send
  C->>AR: POST /api/ai/outline {text, currentSlides}
  AR->>AR: AI on, requireAuth, requireActive, validate
  alt refused, or over 5 a minute or 20 a day
    AR-->>C: 400, 401, 403, 404 or 429
    C-->>U: Show the error
  else accepted
    AR->>SV: draftOutline(text, currentSlides, user)
    loop at most two attempts, until the outline is valid
      SV->>DB: Reserve user and app usage in "USAGE_COUNTER_T"
      SV->>X: POST chat completion, only if within the caps
      X-->>SV: Reply and token count
      SV->>DB: Settle the tokens used
    end
    alt cap spent, provider failure or two invalid replies
      AR-->>C: 422, 429, 502 or 503
      C-->>U: Show the error
    else valid outline
      AR-->>C: 200 {outline, aiToken}
      C-->>U: Insert editable slides and keep the token
      C->>NR: Save note (POST or PUT /api/notes) {slides, aiToken}
      NR->>NR: isAiTokenFor(token, user)
      NR->>DB: Write "POST_T", set pst_ai_assisted_at if valid
      NR-->>C: 200 or 201 {note with aiAssisted}
      C-->>U: Show the AI-assisted label
    end
  end
```
