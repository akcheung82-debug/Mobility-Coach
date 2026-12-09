# Mobility Coach

A phone-camera range-of-motion tracker — the sister app to Form Coach (same look and skeleton, with its own anatomy-style test pictures).
Film a movement, read the angle off a live protractor, save it to a client, track left vs right over time, and get drills to improve it.

- `index.html` — the app (camera, pose tracking, live protractor, results, client progress, backup)
- `tests.js` — **every test lives here**: reference ranges, filming set-up, how each angle is measured, and the drills. Copy a block to add a test.
- `cards.js` — the test-card pictures: anatomy-book style body, limiting muscles in red, protractor, camera badge, cropped to what must be in shot. Pose a test in its `CARDS` list.
- `anatomy.js` — Form Coach figures, kept as a fallback
- `manifest.webmanifest`, `sw.js`, icons — make it installable to the home screen and work offline after the first run

The camera only works over https (GitHub Pages, Netlify and similar).
Each saved test stores the angle, date, view, active/passive, notes (pain, guarding, end feel) and a video with the protractor burned in.
The first test of each movement (per side, view and active/passive) is the baseline; every retest shows baseline vs now side by side.
Results and pictures stay on the phone (localStorage) — Export backup on the Progress page. Videos are kept in the phone's IndexedDB and saved one at a time with "Save video to phone".
