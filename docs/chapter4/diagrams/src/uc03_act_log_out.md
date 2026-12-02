# Activity diagram: Log Out (UC03)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Student / Lecturer / Administrator"]
    start((Start))
    d1{"How does the session end?"}
    a1[Select Log out in the More menu]
    a8[Leave the tab without input]
  end
  subgraph C["Client"]
    a2["POST /api/auth/logout"]
    d2{"Request succeeds?"}
    a3["Show #quot;Could not log out#quot;, stay signed in"]
    a5["Clear draft backups and user, close the socket, open login"]
    d3{"Input in the last 50 minutes?"}
    a9[Leave the socket closed and pause lock renewals]
    d4{"Input again before the cookie expires?"}
    a10["GET /api/auth/me, then reconnect"]
    a12["Open login with #quot;Session expired#quot;"]
    e1(((End)))
    e2(((End)))
    e3(((End)))
    e4(((End)))
  end
  subgraph S["Server"]
    a4["Clear the cookie and browser cache, reply 204"]
    a7["Cut the socket 10 minutes before the token expires"]
    a11["Reply as signed out to the next API request"]
  end
  start --> d1
  d1 -- manual --> a1 --> a2 --> d2
  d2 -- no --> a3 --> e1
  d2 -- yes --> a4 --> a5 --> e2
  d1 -- idle --> a8 --> a7 --> d3
  d3 -- yes --> a10 --> e3
  d3 -- no --> a9 --> d4
  d4 -- yes --> a10
  d4 -- no --> a11 --> a12 --> e4
```
