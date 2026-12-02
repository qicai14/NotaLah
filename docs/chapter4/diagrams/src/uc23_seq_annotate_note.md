# Sequence diagram: Annotate Note (UC23)

```mermaid
sequenceDiagram
  autonumber
  actor U as Student / Lecturer
  participant C as React Client<br/>(NoteDetail, Annotations)
  participant AR as annotations routes
  participant RP as annotations repository
  participant NS as notifications service
  participant DB@{ "type": "database" } as PostgreSQL
  participant S as Socket.io server

  U->>C: Select text on a slide
  alt more than 300 characters
    C-->>U: Disable Annotate and show the limit
  else selection accepted
    U->>C: Choose Annotate, type and post
    loop until the text is 1 to 500 characters
      C-->>U: Show the limit if empty or too long
    end
    C->>AR: POST /api/notes/{noteId}/annotations<br/>{slideId, elementId, quote, offset, body}
    AR->>AR: Header, cookie, requireAuth, requireActive
    AR->>DB: Read the visible published note from "POST_T"
    alt session invalid, account not active or note not visible
      AR-->>C: 401, 403 or 404
      C-->>U: Show the refusal
    else annotations turned off
      AR-->>C: 403 Annotations are turned off
      C-->>U: Show the refusal
    else allowed
      AR->>RP: elementType(note, slide, element)
      RP->>DB: SELECT element from "SLIDE_T"
      alt invalid fields or element is not text
        AR-->>C: 400 {errors}
        C-->>U: Show the refusal
      else valid
        AR->>RP: countLive(note)
        RP->>DB: COUNT "ANNOTATION_T"
        alt already 500 annotations
          AR-->>C: 409 limit reached
          C-->>U: Show the refusal
        else room left
          AR->>RP: addAnnotation(note, user, data)
          RP->>DB: INSERT INTO "ANNOTATION_T"
          AR->>NS: notify(annotation, note author)
          opt author is another user and not blocked
            NS->>DB: INSERT INTO "NOTIFICATION_T"
            NS->>S: emit notification:new to the author's room
          end
          AR-->>C: 201 {annotation}
          C-->>U: Highlight the text and list the annotation
        end
      end
    end
  end
```
