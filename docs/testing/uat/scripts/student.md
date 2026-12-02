# Student task script (P1, P2, P3)

Read the quoted instruction aloud, then start the clock. Scoring rules: [plan](../plan.md#timing-and-scoring). Actual
outcome and Pass/Fail stay blank here; record them in the [results template](../results-template.md).

| Participant | Demo login after UAT-S1 | The other two students (friends for UAT-S6) |
| --- | --- | --- |
| P1 | Student 2 (Priya Nair) | Daniel Tan, Wei Jie Lim |
| P2 | Student 3 (Wei Jie Lim) | Daniel Tan, Priya Nair |
| P3 | Student 1 (Daniel Tan) | Priya Nair, Wei Jie Lim |

Credentials are in the [UAT README](../README.md#uat-seed-82).

## Facilitator setup (after `vp run demo:reset`, in the second browser profile)

1. Make the participant's demo login and each of the other two students friends: each side opens the other's profile and
   presses **Follow** (or **Follow back**) until it shows **Friends**.
2. Register a helper account (student, any made-up name and email, shown below as "UAT Helper").
3. As UAT Helper, open the profile of the participant's demo login, press **Message** and send "Could you share your
   notes?". This is the request the participant accepts in UAT-S5.
4. Log out of the second profile.

## Order

UAT-S1, S3, weight review, S4, S5, S6, S2. After UAT-S1 the participant logs out and the facilitator signs them in with
the demo login (not timed).

## Test cases

| TC ID | Test description | Test data | Expected outcome | Actual outcome | Pass/Fail |
| --- | --- | --- | --- | --- | --- |
| UAT-S1 | Register, log in and complete the profile | A made-up name, email and password (8 characters or more); programme from the list; a one-line bio | The account is created, the participant logs in with it, and the profile shows the saved programme and bio | | |
| UAT-S2 | Create a three-slide note, save it as a draft, publish it publicly with a module and two hashtags; once by hand, once with the assistant | Passage A and passage B (below); module UAT101-3-2; two hashtags of the participant's choice | Each run ends on the page of a public three-slide note with the module and two hashtags. Median assisted/manual ratio at most 0.5 (B3) | | |
| UAT-S3 | Browse the feed for five minutes; like, comment on and save at least one note | Seeded feed | The note shows as liked and saved, and the comment appears under it | | |
| UAT-S4 | Find the notes for a module code and for a hashtag, timed separately | Module code `UAT102-3-2`; hashtag `#os` | Module search lists the five seeded Operating Systems and Networks notes; hashtag search lists the three seeded `#os` notes. Median under 30 s for each | | |
| UAT-S5 | Message the author of a note you are not connected to; then accept a request sent to you | Note "Database normalisation in 3 steps" (Dr Aisha Rahman); the waiting request from UAT Helper | The message is sent as a request with the note attached ("Request sent"); the helper's request is accepted and opens as a chat | | |
| UAT-S6 | Create a group chat with two friends and share a note in it | The two other students; group name of the participant's choice; note "SQL joins cheat sheet" | A named group with both friends exists and contains a message with that note's address | | |

## Instructions

**UAT-S1.** "Create a student account for yourself using made-up details, log in, and complete your profile with your
programme and a short bio."

**UAT-S3.** "Browse the feed as you normally would for five minutes." Time the browse but do not score it. Then, with a
new clock: "Like one note, leave a comment on it and save it." If the participant already did so while browsing, record
that and ask them to repeat it on another note.

**Weight review (not timed, NFR5).** From the top of the feed, write down the titles of the first five notes. Ask:
"Do these match the modules you care about?", "Is any note high up only because it is popular?", "Did a lecturer-verified
note appear where you expected it?" and "Is anything too old to be this high?" Open **Why this note?** on one card and
ask whether the explanation makes sense. The seed has little engagement and, in a student session, no verification, so
record when an answer cannot be judged from this data.

**UAT-S4.** Start each from the feed. "Find the notes for module UAT102-3-2." Stop the clock when the results are on
screen and the participant says they have found them. Then: "Now find the notes tagged os."

**UAT-S5.** "Open the note 'Database normalisation in 3 steps' and send its author a message about it." Continue the
same clock: "Someone has asked to message you. Find the request and accept it."

**UAT-S6.** "Create a group chat with your two friends, give it a name, and share the note 'SQL joins cheat sheet' in
it." The app attaches a note card only to a direct chat (**Message author**), so sharing to a group means sending the
note's address in the message. Do not tell the participant this; record what they try.

**UAT-S2 (B3).** Follow the [B3 protocol](../b3-time-saved-protocol.md): both runs start at `/notes/new` with an empty
editor and stop at the published note's page. The participant reads the passage first and says when ready; reading time
is excluded. Order and texts:

| Participant | First run | Second run |
| --- | --- | --- |
| P1 | Manual, passage A | Assisted, passage B |
| P2 | Assisted, passage A | Manual, passage B |
| P3 | Manual, passage A | Assisted, passage B |

Instruction, manual: "Make a three-slide note from this passage, with a heading and the key points on each slide. Save it
as a draft, then publish it publicly with module UAT101-3-2 and two hashtags."
Instruction, assisted: the same, plus "Use **Draft slides from text** with the passage, then fix whatever it got wrong
until you would publish it." Give the passage as a text file so it can be pasted. Delete extra blank slides or not as the
participant wishes. A run that fails on a provider error is recorded, excluded from the median and repeated once. B3 does
not apply to UAT-S1 or S3 to S6.

### Passage A

> A relational database stores data in tables made of rows and columns. Each row is identified by a primary key, a value
> that is unique and never empty. A foreign key in one table refers to the primary key of another and links the two
> records. Referential integrity means the database rejects a foreign key that points to a row that does not exist. When
> a referenced row is deleted, the designer chooses what happens: the delete can be refused, it can cascade to the
> dependent rows, or the foreign key can be set to null. Constraints such as not null, unique and check add further
> rules. Declaring these rules in the database is safer than relying only on application code, because every program that
> writes to the tables must obey them. Good key design therefore keeps data consistent as the system grows and changes
> over several years.

### Passage B

> A transaction is a group of database operations that succeed or fail as one unit. Moving money between two accounts is
> the usual example: one balance goes down and the other goes up, and neither change should happen alone. A transaction
> ends with a commit, which makes its changes permanent, or a rollback, which undoes them. Concurrent transactions can
> interfere with each other. A dirty read sees changes that were never committed. A lost update happens when two
> transactions overwrite the same value. Databases prevent such problems with locks or with multiple versions of rows.
> Isolation levels let a developer trade strictness for speed. Two transactions that each wait for a lock held by the
> other form a deadlock, and the database ends one of them so that the other can finish its work.

The passage lengths follow the protocol's 120 to 150 words.
