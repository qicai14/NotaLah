# Activity diagram: Log In (UC02)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph G["Guest"]
    start((Start))
    a1["Enter email and password, submit"]
  end
  subgraph C["Client"]
    d1{"Both fields filled?"}
    a2["Show #quot;Email and password are required#quot;"]
    a3["POST /api/auth/login"]
    a4[Show the error message on the form]
    a8["Keep user in memory, open the socket"]
    d5{"Where to go next?"}
    a9[Return to the saved page]
    a10[Open the lecturer approval console]
    a11[Open the ranked feed]
    e1(((End)))
    e2(((End)))
    e3(((End)))
  end
  subgraph S["Server"]
    d2{"CSRF header present and under rate limits?"}
    d3{"Account exists, not deleted, password matches?"}
    d4{"Account suspended?"}
    a5["Reply 401 #quot;Invalid email or password#quot;"]
    a6["Reply 403 #quot;This account is suspended#quot;"]
    a7["Set HTTP-only cookie notalah_token, reply 200"]
    a12["Reply 403 or 429"]
  end
  start --> a1 --> d1
  d1 -- no --> a2 --> e1
  d1 -- yes --> a3 --> d2
  d2 -- no --> a12 --> a4
  d2 -- yes --> d3
  d3 -- no --> a5 --> a4
  d3 -- yes --> d4
  d4 -- yes --> a6 --> a4
  a4 --> e2
  d4 -- no --> a7 --> a8 --> d5
  d5 -- saved page --> a9 --> e3
  d5 -- administrator --> a10 --> e3
  d5 -- otherwise --> a11 --> e3
```
