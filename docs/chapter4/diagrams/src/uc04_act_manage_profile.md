# Activity diagram: Manage Profile (UC04)

Mermaid has no activity type; swimlanes are subgraphs.

```mermaid
flowchart TB
  subgraph U["Student / Lecturer"]
    start((Start))
    a1[Open a profile page]
    a5[Select Edit profile]
    a7["Change display name, programme or bio, save"]
  end
  subgraph C["Client"]
    a3[Show public details and visible notes]
    a14[Show only the name and Unblock]
    a2["Show #quot;This profile is not available#quot;"]
    a4[Show own profile with Edit profile]
    a6[Fill the form with current values and programmes]
    a8["PUT /api/users/me"]
    a9[Show the error and keep the form]
    a12[Update the signed-in user and show the profile]
    e1(((End)))
    e2(((End)))
    e3(((End)))
    e4(((End)))
  end
  subgraph S["Server"]
    d1{"Profile visible to viewer?"}
    d0{"Blocked by the viewer?"}
    d2{"Own profile?"}
    d3{"Session valid and account active?"}
    d4{"Fields valid and programme allowed?"}
    a10["Reply 401 or 403"]
    a11["Update the user row, reply 200"]
    a13["Reply 400 with field errors"]
  end
  start --> a1 --> d1
  d1 -- no --> a2 --> e1
  d1 -- yes --> d0
  d0 -- yes --> a14 --> e2
  d0 -- no --> d2
  d2 -- no --> a3 --> e2
  d2 -- yes --> a4 --> a5 --> a6 --> a7 --> a8 --> d3
  d3 -- no --> a10 --> a9
  d3 -- yes --> d4
  d4 -- no --> a13 --> a9
  a9 --> e3
  d4 -- yes --> a11 --> a12 --> e4
```
