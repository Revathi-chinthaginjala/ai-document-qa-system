# Pipeline Pilot

Pipeline Pilot is a polished single-page web app for tracking job applications, interviews, follow-ups, deadlines, and notes in one place. It runs entirely in the browser, saves data with `localStorage`, and supports JSON import/export so the board can be backed up or moved later.

## Why this is a solid portfolio project

It is small enough to ship quickly, but it still shows product thinking:

- A clean responsive UI instead of a plain demo page
- Real state management in the browser
- Search, filtering, and sorting
- Priority scoring for follow-ups
- Dashboard stats and stage analytics
- Import/export for data portability

## Files

- `index.html` contains the app structure
- `style.css` contains the visual system and responsive layout
- `app.js` contains the application logic and persistence

## Run it locally

Open `index.html` in a browser.

If you want a local dev server, you can also use VS Code Live Server or any static server.

## Publish it fast

### GitHub Pages

1. Create a new GitHub repository.
2. Upload these files.
3. In GitHub, open `Settings` -> `Pages`.
4. Set the source to deploy from the main branch root.
5. Your live link will look like `https://yourusername.github.io/repository-name/`.

### Vercel or Netlify

Import the repo and deploy it as a static site. No build step is required.

## A form-ready explanation

Use this if an application asks you to explain a complex system you built:

> I built a job application tracking system that keeps opportunities, follow-ups, deadlines, and notes in one place. Instead of managing everything manually across spreadsheets and tabs, the app organizes each role by stage, highlights what needs attention first, and saves progress directly in the browser. The more complex part was designing the logic that decides which applications are urgent, which ones need follow-up, and how to make the dashboard feel simple even though it handles multiple states at once. In plain language, I built a personal control center that reduces missed steps and makes a messy process easier to manage.
