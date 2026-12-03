# Sequence diagram: Manage Academic Catalogue (UC32)

```mermaid
sequenceDiagram
  autonumber
  actor A as Administrator
  participant C as React Client<br/>(AdminModules)
  participant API as moderation routes<br/>(requireAuth, requireRole admin)
  participant R as modules repository
  participant DB@{ "type": "database" } as PostgreSQL

  Note over A,API: Writes carry the cookie and X-Requested-With: notalah
  alt modules
    A->>C: Open the module list
    C->>API: GET /api/admin/modules
    API-->>C: 200 modules
    A->>C: Add or rename a module
    C->>API: POST /api/admin/modules<br/>or PATCH /api/admin/modules/{moduleId}
    alt input invalid
      API-->>C: 400
      C-->>A: Show the field or error message
    else input valid
      API->>R: createModule or updateModule
      R->>DB: INSERT or UPDATE "MODULE_T"
      alt code unique (add) or module found (rename)
        API-->>C: Add 201, rename 200, with the module
        C-->>A: Update the module list
      else duplicate code (add) or unknown module (rename)
        API-->>C: Add 409, rename 404
        C-->>A: Show the field or error message
      end
    end
  else academic terms (no screen, direct API call)
    A->>API: GET /api/admin/terms
    API-->>A: 200 terms
    alt delete a term
      A->>API: DELETE /api/admin/terms/{termId}
      API->>R: deleteTerm
      R->>DB: DELETE "TERM_T"
      alt term found
        API-->>A: 204
      else not found
        API-->>A: 404
      end
    else add or replace a term
      A->>API: POST /api/admin/terms<br/>or PUT /api/admin/terms/{termId}
      alt name or dates invalid
        API-->>A: 400
      else input valid
        API->>R: createTerm or updateTerm
        R->>DB: INSERT or UPDATE "TERM_T"
        alt name unique and term found
          API-->>A: Add 201, replace 200, with the term
        else duplicate name or unknown term
          API-->>A: Duplicate name 409, replace of an unknown term 404
        end
      end
    end
  end
```
