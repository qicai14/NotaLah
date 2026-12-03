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
  participant IO as Socket.io server

  alt add an annotation
    U->>C: Select text on a slide
    alt Not signed in
      C-->>U: Offer log in
    else Signed in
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
                NS->>IO: emit notification:new to the author's room
              end
              AR-->>C: 201 {annotation}
              C-->>U: Highlight the text and list the annotation
            end
          end
        end
      end
    end
  else read the annotations
    C->>AR: GET /api/notes/{noteId}/annotations
    AR->>DB: Read the visible note in "POST_T"
    alt note not visible
      AR-->>C: 404
    else annotations turned off
      AR-->>C: 200 {annotationsOn: false, annotations: []}
    else annotations on
      AR->>RP: listAnnotations
      RP->>DB: SELECT "ANNOTATION_T"
      AR-->>C: 200 {annotationsOn: true, annotations}
    end
    C-->>U: Show the annotations, or none
  else delete an annotation
    U->>C: Choose Delete on an annotation
    C->>AR: DELETE /api/notes/{noteId}/annotations/{annId}
    AR->>RP: findAnnotation
    RP->>DB: SELECT "ANNOTATION_T"
    alt annotation not found, or the caller cannot see the note
      AR-->>C: 404
    else neither the annotator nor the note's author
      AR-->>C: 403
    else allowed
      AR->>RP: softDelete
      RP->>DB: UPDATE "ANNOTATION_T" deleted time
      AR-->>C: 204
      C-->>U: Remove the annotation from the list
    end
  else the owner turns annotations on or off
    U->>C: Switch annotations on or off
    C->>AR: PATCH /api/notes/{noteId}/annotations {enabled}
    AR->>DB: Check that the caller owns the note
    alt session invalid, account not active, not the owner or note not found
      AR-->>C: 401, 403 or 404
    else enabled is not true or false
      AR-->>C: 400
    else owner
      AR->>RP: setAnnotationsOn
      RP->>DB: UPDATE "POST_T"
      AR-->>C: 200 {annotationsOn}
      C-->>U: Show or hide the annotations
    end
  else report an annotation (UC20)
    U->>C: Choose Report on an annotation and pick a reason
    C->>AR: POST /api/notes/{noteId}/annotations/{annId}/report {reason, details}
    AR->>DB: Check the note and the annotation
    alt note or annotation not found
      AR-->>C: 404
    else invalid reason, or the caller's own annotation
      AR-->>C: 400
    else lecturer-only reason from a user who is not an approved lecturer
      AR-->>C: 403
    else already reported by this user
      AR-->>C: 409
    else stored
      AR->>RP: addReport
      RP->>DB: INSERT "REPORT_T"
      AR-->>C: 201 {reported: true}
      C-->>U: Confirm the report
    end
  end
```
