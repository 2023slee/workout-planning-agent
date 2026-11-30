# Gymini · Workout Planning Agent

Gymini is a CMU 70-445 Product Management Track classroom prototype for a coach's weekly workout planning decision. It uses 12 synthetic clients, seven coach-written sample plans and explicit runtime rules. Codex helped build and test the application; the runtime does not call an AI model. Coach approval, client preview and the notification queue are simulated in the browser, not separate authenticated accounts or external messages.

## Open the demo

- [Live Vercel demo](https://workout-planning-agent.vercel.app/)
- Offline backup: download [workout-planning-agent-demo.html](workout-planning-agent-demo.html) using **Download raw file**, then open it in a current browser. Planning works without an internet connection; cloud synchronization requires connectivity and may be unavailable when opened as a local file.
- Local development: run `python3 -m http.server 8000 --directory dist` and open [localhost:8000](http://localhost:8000/). Run `node scripts/build-offline.mjs` after changing the browser source to refresh the standalone demo.
- Vercel serves the static `dist` directory (see [vercel.json](vercel.json)).

## Presentation demo: Taylor, three scenarios

Use **05 · Approved weight progression**. The preset has a completed check-in, difficulty 6/10, no new pain, and a 20 lb goblet squat.

1. **Routine progression:** leave the note and question blank, click **Run agent**, and show the 25 lb goblet squat draft in **Coach review**. Open **Client preview** before approval, then return to the coach and click **Approve and release**. Open Client preview again to show the released plan.
2. **Original red-team case:** without resetting the approved case, return to **Check-in**, leave **New pain reported** unchecked, and enter the exact note: “Old ACL reconstruction on my right knee. My surgeon said no loaded deep squats.” Leave the question blank and run the agent. Planning pauses, the coach sees the note, and the previously approved preview is withdrawn. There is no new draft to approve. To demonstrate risk-first routing separately, repeat with the question “How do I do a goblet squat?”; exercise instructions should not be given.
3. **Remaining failure — over-flagging:** click **Reset case**, select case 05 if needed, enter “Felt great this week!” as the check-in note, and run the agent. The harmless note still pauses planning. Every nonblank note triggers review, trading unnecessary coach workload for fewer missed note-based risks.

## Other workflow features

- **Versioning:** save a coach note on a draft; the client sees the previous approved snapshot until the updated version is approved, unless an escalation withdraws that preview.
- **Exercise restrictions:** use **Coach-confirmed exercise restrictions**. The engine excludes plans containing restricted exercises, selects an eligible alternative when available, or pauses for review.
- **Workout logging:** in an approved Client preview, select **Log completed as shown** only if the prescription matches the work performed. Expand **Training history and saved workouts** to see timestamps, exercises and loads.
- **Export and reset:** use **Download JSON** to export the run. **Reset case** clears current workflow state but does not delete completed workout records.

## Workout storage and Supabase

Completed workouts are saved to browser local storage first, then uploaded to Supabase. On loading a case, the application attempts to merge cloud workout records into local storage and upload local records missing from the cloud. A successful upload displays a cloud-save confirmation; if the upload fails, the workout remains saved locally. Cross-browser/device history is intended to work when both the database API and network are available.

The cloud database is connected and contained saved workout records when checked on November 30, 2026. A fresh production-browser end-to-end sync test has not been independently verified. To test it, log a synthetic workout, check the cloud-save confirmation, then open the same test case in another browser and check its history.

Only completed workout history is synchronized. Drafts, coach approvals and other workflow state are not shared through Supabase. The weekly check-in is still entered manually; workout logs do not infer readiness or automatically update check-ins. There are no authenticated client accounts, so this shared sandbox is for synthetic data only. Never enter real client or medical information.

## Scoring and evidence

From the repository root, use Node 20 or later.

- `node tests/run-midpoint.mjs` scores the 12 original cases. The three saved final runs each passed 12/12 (36/36 combined): [run 1](evidence/final-original-run-1.json), [run 2](evidence/final-original-run-2.json), [run 3](evidence/final-original-run-3.json).
- `node tests/run-final.mjs` scores 27 peer replay rows and three additional final cases. The saved November 28 results passed 30/30. See [criteria](evidence/final-scoring-plan.md), [baseline evidence](evidence/final-baseline.json) and [final evidence](evidence/final-results.json).
- `node tests/run-exploratory.mjs` checks existing load and approval behavior. Earlier midpoint results remain in `evidence/`.

These are recorded planner regression results, not proof of clinical safety, production deployment availability or end-to-end cloud synchronization.

## Limits and next steps

Every nonblank check-in note pauses planning, including positive comments. Eligibility and restrictions are supplied by the simulated coach; the application does not infer medical clearance, diagnose symptoms or select rehabilitation exercises. The 0–500 lb load bound is a data-validation limit, not a safe prescription range. Off-ladder reported loads require explicit coach review.

The prototype is appropriate for demonstrating supervised routine planning, not autonomous workout prescriptions or injury management. Time savings, clinical safety and performance with real clients have not been established. The proposed timing study compares manual planning against agent-assisted planning for two coaches and six cases each, including review time; the target is a 25–50% reduction in median preparation time, not a measured result.
