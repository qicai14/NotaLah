# Sequence diagram: Improve Text with AI (UC31)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(TextActions)
  participant AR as ai routes
  participant SV as ai service<br/>and provider
  participant DB@{ "type": "database" } as PostgreSQL
  participant X as AI provider API

  U->>C: Open AI help on a text box and pick an action
  alt empty or over 2000 characters
    C-->>U: Show the limit
  else accepted
    C->>AR: POST /api/ai/rewrite {text, action}
    AR->>AR: AI on, requireAuth, requireActive, validate
    alt refused, or over 5 a minute or 20 a day
      AR-->>C: 400, 401, 403, 404 or 429
      C-->>U: Show the error
    else allowed
      AR->>SV: transformText(action, text, user)
      SV->>DB: Reserve user and app usage in "USAGE_COUNTER_T"
      alt user or app cap spent
        AR-->>C: 429 or 503
        C-->>U: Show the error
      else reserved
        SV->>X: POST chat completion
        X-->>SV: Reply and token count
        SV->>DB: Settle the tokens used
        alt provider failure or invalid reply
          AR-->>C: 422, 502 or 503
          C-->>U: Show the error
        else request timed out or cancelled in the client
          C-->>U: Stop waiting and show why nothing was applied
        else valid reply
          AR-->>C: 200 {text or questions, aiToken}
          alt box changed, locked or gone, no room for the result, or a quiz reply that is not 3 to 5 question pairs
            C-->>U: Show why nothing was applied
          else quiz
            C-->>U: Add a quiz slide
            C->>C: Keep aiToken for the next save,<br/>which applies the AI-assisted label
          else rewrite or shorten
            C-->>U: Replace the box text
            C->>C: Keep aiToken for the next save,<br/>which applies the AI-assisted label
          end
        end
      end
    end
  end
```
