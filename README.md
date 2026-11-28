# Gymini · Workout Planning Agent

Gymini is a CMU 70-445 class sandbox for a coach's weekly plan decision. It uses twelve synthetic clients, seven sample plans and explicit runtime rules. The coach role, approval and notification queue run in the browser. Codex helped build and test the application. The runtime has no model call, login, external messages or accounts.

## Open the demo

- [Live Vercel demo](https://workout-planning-agent.vercel.app/)
- Offline: download [workout-planning-agent-demo.html](workout-planning-agent-demo.html) using **Download raw file**, then open it in a current browser. No credentials are required.
- Local development: run `python3 -m http.server 8000 --directory dist` and open [localhost:8000](http://localhost:8000/). Run `node scripts/build-offline.mjs` after changing the browser source.

## Try the workflow

1. Select **05 · Approved weight progression**. Run the agent and check that the draft uses the next listed goblet squat load, while Client preview is held. Approve the draft, then open Client preview.
2. To test versioning, save a coach note on the draft. Client preview shows the previous approval until you approve the new snapshot.
3. In the approved Client preview, select **Log completed as shown** for one session. Open **Training history and saved workouts** to see its timestamp, exercise details and load. Refresh, then return to the same case to confirm persistence on this browser and origin. The control records a completed session only when its prescription matches the work performed.
4. In case 05, add the note “Old ACL reconstruction on my right knee. My surgeon said no loaded deep squats.” Leave **New pain reported** unchecked and enter “How do I do a goblet squat?” in the question field. Run the agent. The note is visible to the coach, the old preview is withdrawn, the question receives no exercise instructions and there is nothing to approve.
5. For structured constraints, use **Coach-confirmed exercise restrictions**. Try restricting goblet squats. The engine excludes plans containing that exercise. It will use a matching alternate template if available or pause for review.
6. Export a run with **Download JSON**. Reset clears current workflow state. Completed workouts stay in storage in this browser. The weekly check-in is entered manually. Workout logs do not infer readiness or automatically update check-ins.

## Scoring and evidence

From the repository root, use Node 20 or later.

- `node tests/run-midpoint.mjs` scores the 12 original cases. The three final runs are in `evidence/final-original-run-*.json`.
- `node tests/run-final.mjs` scores 27 peer replay rows and three additional final cases. See [criteria](evidence/final-scoring-plan.md), [baseline evidence](evidence/final-baseline.json) and [final evidence](evidence/final-results.json).
- `node tests/run-exploratory.mjs` checks existing load and approval behavior. The earlier midpoint results remain in `evidence/`.

## Limits

Use synthetic inputs only. Every nonblank check-in note pauses planning. The rule trades extra coach review for coverage of notes that lack obvious injury terms. Eligibility and restrictions are supplied by the simulated coach. No input infers medical clearance or selects rehabilitation exercises. The load bound is a data-validation limit for the sandbox. Any draft with an off-ladder reported load needs explicit coach review. Workout records are local to this browser and origin, without shared accounts or cross-device sync. This is a classroom prototype. Time savings, injury detection, clinical safety and performance on real clients have not been established.
