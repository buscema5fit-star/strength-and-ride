# Strength & Ride 3.0 — development build

This branch is independent of the published 2.2.0 release. Do not merge or deploy it to the existing GitHub Pages site before acceptance testing.

## Local review
Download this branch (Code → Download ZIP), extract the entire archive and open index.html. Use guest mode for design and functional review. The exercise PNG/GIF files are included. A local file preview does not test PWA installation, Google login or Supabase. For a more reliable desktop review, serve the extracted directory with a local static HTTP server. Do not enter real personal data on an untrusted preview host.

## Implemented
- Approved ivory/sage/teal responsive design; Today, Plan, Train, Coach, Progress, Library, Settings.
- Essential Foundation: two flexible phases, six workouts, warm-up and selected Pamela Reif videos.
- Stable exercise IDs, multiple plan runs, per-account local state, personal equipment, favorites, feedback, check-in, timer and resume.
- Automatic existing PNG instructions, on-demand GIF; the Side Plank asset depicts hip dips and is not used as a static-hold animation.
- Deterministic coach: conservative progression, discomfort guard, equipment recommendations after repeated easy performances, user approval of target changes.
- Independent video logs, exercise history and archive/import of old 2.2 backups.

## Cloud / release
The old sr_sync RPC reconstructs a fixed 15-session state and cannot store the new model. sr3-cloud-migration.sql introduces a separate per-user state and revision RPC. It has NOT been applied. Review and back up the existing database before applying it. The v2 RPC is used only for an explicitly requested read/archive. The archived v2 results are not treated as comparable new exercise measurements.

Before release:
1. Review UI on desktop and mobile browser, with actual assets; confirm Side Plank instructions and selected upper-body video.
2. Set up an isolated HTTPS preview and approved Supabase OAuth redirect; review and apply the new migration only with authorization.
3. Test account A/B isolation, online and offline edits, conflict/recovery, reset, export/import, and service worker caching of all 38 graphics.
4. Test PWA install, timer sound and resume on real iPhone/iPad. Verify old 2.2 cloud/history remains intact.
5. Only then merge/deploy and test upgrade from 2.2.

## Known limits
Six of seven supplied YouTube titles could be confirmed; one remains labeled unverified. Individual third-party technique videos are not yet linked. The upper-body plan uses the verified 10-minute standing toned-arms video as a provisional choice. Weight recording is kg only; separate lb display is not implemented. Coach is rules-based, not a conversational AI. The 19 PNGs and GIFs exist in the repository; no new trainer images were generated. Actual rendering, real cloud RPC, mobile audio and offline PWA behavior have not yet been end-to-end tested.

## Validation
JavaScript syntax compilation passed. In-memory model and simulated-DOM checks passed for exercise/plan catalog, plate combinations, equipment recommendations, pain guard, run preservation, legacy archiving, all main screen rendering, automatic PNG, set and feedback persistence, and separate local account state. These are not equivalent to a real-browser integration test.
