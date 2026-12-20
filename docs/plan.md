# StoreScout field guide

An agent leaves Roy Stores with a promise to call on Friday. The phone has no signal. They enter the name, tap Follow-up, type the reminder and save. The newest card shows Pending. They can walk away. When the app is open and connectivity returns, that same card changes to Synced.

![Two-screen concept](screens.png)

This is a design reference. The native app uses inline photo expansion and a Cancel action. The illustration's chevrons do not imply a third screen.

## Build the daily loop

| Surface | What the agent needs | UI decision |
| --- | --- | --- |
| Today | Did I record this stop? | Show local date, today's totals and newest first. Keep Log visit within thumb reach. |
| Visit card | What happened and did it arrive? | Name, time, outcome, optional note and thumbnail. Pair a clock with Pending and a checked cloud with Synced. |
| Log visit | How little can I enter? | Require a name up to 100 characters and one explicit choice. Order placed, Follow-up, No order or Shop closed. Never preselect a business result. |
| Extras | What should I remember? | Allow a 500-character note and one optional JPEG. Offer preview, retake and remove. Camera denial must leave Save available. |
| Recovery | Should I enter it again? | Show saved-on-phone reassurance only for committed rows. On write failure retain the form and offer another save. On read failure show a retry action. |

Use forest #104D41 for the summary, mint #DEF2E8 for supporting visuals, amber #FFF0D4 for waiting and red #A13124 for errors. Use text alongside every status icon. Target 48 dp controls. Check the smallest supported phone with enlarged type, keyboard open and a screen reader.

## Persistence and delivery

1. Validate in the form and repository. Guard repeat taps. Insert the payload, timestamp and random ID with synced=0 in one SQLite statement. This row doubles as the queue entry. Close only after the write completes. An unsaved draft can be lost on termination.
2. Read local midnight through the next midnight, excluding the upper bound. The summary covers today. The pending banner includes earlier dates so a midnight rollover cannot hide the backlog.
3. While active, refresh on startup, save, network change, resume and a tap on the status chip. Poll every 30 seconds. Run one worker, oldest pending row first. A reachability signal permits an attempt. Only a receiver acknowledgement permits marking that ID synced.
4. On delivery failure keep the row and retry after 3, 6, 12, 24, 48 and then 60 seconds. Events can trigger an earlier attempt. Resume on foreground. A lost acknowledgement replays the same ID, which the second SQLite database accepts once.

The stub stays on the same phone. Clearing app data or losing the device can destroy both copies. No background delivery or remote backup is promised.

## Delivery milestones

| Order | Work | Exit criterion |
| --- | --- | --- |
| 1 · Local build | Run the README setup and automated checks. Inspect the screens with sample data. | Save with only required fields. Confirm the visit survives a cold start offline. |
| 2 · Field rehearsal | Run the matrix below on Android and iOS release builds. Observe an agent using one hand. | Agent can distinguish saved from delivered without coaching. No missing or duplicate records. |
| 3 · Remote pilot | Replace sendVisit with authenticated PUT /visits/{id}. Include shop, outcome, note, created in epoch milliseconds and optional photo. Enforce unique IDs per account. Return success only after durable storage. | Drop the response after commit and replay. Confirm one server row and one synced card. |
| 4 · Release | Add request timeouts, retry jitter, rate-limit handling and isolation for permanently rejected rows so one cannot block the queue. Agree on photo consent, retention, device protection and deletion. | Test a full day's backlog on slow cellular. Monitor oldest pending age and retry counts without logging notes or photos. |

## Acceptance and demo script

- Start with an empty test install. Try a blank name and no outcome. Verify inline guidance and no insert.
- Disable connectivity. Save Roy Stores with Follow-up and no photo. Tap Save twice quickly. Verify one Pending card. Force-stop and reopen offline.
- Save City Mart with a photo. Expand it after restart. Repeat with denied camera permission and verify text-only save.
- Restore connectivity while foregrounded. Watch pending counts fall and verify both cards remain. Repeat with connectivity restored while closed and then reopen.
- Inject a failed write on a test build. Confirm the draft stays editable. Simulate a lost reply and a date change with the repository tests.
- For a 30-second recording use fictional data, hide notifications and capture the offline save, relaunch and reconnect sequence. Check the clip for private details before linking it in the README.
