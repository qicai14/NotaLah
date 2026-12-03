# Sequence diagram: Search Content (UC14)

```mermaid
sequenceDiagram
  autonumber
  actor U as Guest / Signed-in user
  participant C as React Client<br/>(Search, FilterSheet)
  participant M as Express middleware<br/>(optionalAuth)
  participant R as search routes
  participant S as search service
  participant RP as search repository
  participant FR as feed repository
  participant DB@{ "type": "database" } as PostgreSQL
  U->>C: Type a query and choose a tab
  alt Query blank
    C-->>U: Show the search hint, send nothing
  else Query entered
    opt Set note filters (Top or Notes tab)
      U->>C: Lecturer content, term or date range, module (the module filter needs sign-in)
    end
    loop First page, then each time Load more is selected
      C->>M: GET /api/search with query, tab, filters, cursor and asOf
      Note over C,M: A read over the limit is refused with 429 (guests are counted by IP)
      M->>R: Forward as user or guest
      opt Term filter given
        R->>DB: SELECT term dates from "TERM_T" (modules repository)
      end
      alt Invalid parameters or unknown term
        R-->>C: 400 error
        C-->>U: Show the error with Clear filters or Try again
      else Parameters valid
        alt People, Hashtags or Modules tab
          R->>RP: searchPeople, searchHashtags or searchModules
          RP->>DB: SELECT from "USER_T", "HASHTAG_T" or "MODULE_T"
        else Top or Notes tab
          R->>S: searchNotes with filters
          S->>RP: matchNotes
          RP->>DB: Full-text or hashtag match on "POST_T" with visibility rules
          S->>S: Score text rank, engagement and lecturer validation
          S->>FR: getNotesByIds
          FR->>DB: SELECT notes of the page
          opt Top tab first page
            R->>RP: Search people, hashtags and modules, 3 each
            RP->>DB: SELECT matches
          end
        end
        R-->>C: 200 items and next cursor
        alt No results
          C-->>U: Show No results and how to widen
        else Results found
          C-->>U: Show results with Load more if a cursor exists
        end
      end
    end
  end
```
