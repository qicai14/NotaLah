# Activity diagram: Register Account (UC01)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph G["Guest"]
    start((Start))
    a1[Select Register]
    a3["Enter details, choose Student or Lecturer, submit"]
  end
  subgraph C["Client"]
    a2["Show form and load the programme list"]
    a4["POST /api/auth/register"]
    a5[Show the request error on the form]
    a6["Highlight invalid fields, keep entries"]
    a7["Show #quot;This email is already registered#quot; with a Log in link"]
    a11["Open the login form with a success notice"]
    e1(((End)))
    e2(((End)))
    e3(((End)))
    e4(((End)))
  end
  subgraph S["Server"]
    d1{"CSRF header present and under rate limits?"}
    d2{"All fields valid and programme listed?"}
    d3{"Email already registered?"}
    d4{"Lecturer role chosen?"}
    a8["Store student role with lecturer status pending and staff ID"]
    a9[Store student role]
    a10["Hash password, insert user, reply 201 without cookie"]
  end
  start --> a1 --> a2 --> a3 --> a4 --> d1
  d1 -- no --> a5 --> e1
  d1 -- yes --> d2
  d2 -- no --> a6 --> e2
  d2 -- yes --> d3
  d3 -- yes --> a7 --> e3
  d3 -- no --> d4
  d4 -- yes --> a8 --> a10
  d4 -- no --> a9 --> a10
  a10 --> a11 --> e4
```
