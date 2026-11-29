# STEFIT — workout PWA (V4, v1.0)

Mobile-first Lithuanian web app; no server or API keys. Exercise names stay in English. Data is saved locally, under a separate storage key (`stefit.app.v1`), not to GitHub. Do not copy this over the original workout-app repository.

## GitHub Pages
1. Create a new repository at https://github.com/new, named `stefit`. For free GitHub Pages, use Public visibility (no personal logs are stored in the repository).
2. Unzip the package and upload the **contents** of the stefit folder to the repository root, not the folder itself.
3. Commit to main. In Settings → Pages, select Deploy from a branch → main → / (root) → Save.
4. Open the published URL shown by GitHub Pages. On iOS Safari use Share → Add to Home Screen; on Android Chrome use menu → Install app / Add to Home screen. The first successful load needs internet. Offline installation and browser support vary.

## Local testing
From the extracted folder: `python -m http.server 8000`, then open `http://localhost:8000`. Or open index.html directly for basic use; service workers require HTTP localhost or HTTPS. The separate STEFIT-preview.html is a single-file preview for quick inspection, not an installable PWA. Its local storage may differ from the deployed site. Export/import via settings to transfer records.

## Behavior
- The first two weeks default to a gradual restart. Select Pilna V4 programa in settings to use the full 200 min target from day one. These are adjustable program defaults, not medical prescriptions.
- Home sessions use sequential timed blocks; Gym exercises use manual set confirmation and rest timers. A completed timer is a proxy for participation, not movement detection. Backgrounding or reloading pauses the session. Exiting saves the completed blocks. No sensor confirmation.
- Cardio is logged by duration or a timer. Walking is confirmed manually, and the same planned walk cannot be duplicated by repeated confirmation. Count only moderate-intensity equivalent activity; this version does not automatically convert vigorous minutes.
- Gym A/B alternate after confirmed sessions. Missed sessions are suggested on remaining days, with at least two calendar days between suggested full-body sessions. The Saturday cardio recommendation is capped at 60 minutes (30 in early ramp). Missed targets do not carry as debt. A planned session is not counted as completed.
- Food ideas rotate from a 28-item starter library. No calorie counting, diet prescriptions, or compensation for missed workouts. No allergy filtering yet.
- No Apple Health/Health Connect, background GPS, push notifications, cloud sync, exercise photos or video in v1. Exercise technique cues are included. Keep data local or export a backup; deleting browser data can remove logs.
