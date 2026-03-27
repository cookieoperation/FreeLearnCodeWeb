# FreeLearnCodeWeb

A Codecademy-inspired learning platform clone (excluding AI and Professional upsell features), built as a client-side web app.

## Included features

- Home landing page with feature overview
- Large/unlimited-feeling course catalog (core + generated courses)
- Course enrollment and wishlist
- Learning paths
- Lesson player with quiz checkpoints
- Progress tracking and certificates
- Notes per course
- Learner dashboard (XP, streaks, runs)
- Code playground with unlimited JavaScript executions
- Community forum (local, demo)
- Custom course creator

## Run locally

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Validate locally

Use the included validation script (instead of trying to run Python compilation against JavaScript files):

```bash
./scripts/validate.sh
```
