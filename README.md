# Planora - Smart ToDo Workspace

Planora is a beginner-friendly, local-first React ToDo application. It combines everyday task tracking with features normally found in modern productivity products: recurring tasks, checklists, focus sessions, dashboard reporting, data backup, browser reminders, theming and offline availability.

This project is built with **React `19.2.6`**, **React DOM `19.2.6`**, **Vite `8.0.14`** and its React plugin `6.0.2`, which are the current npm releases resolved on May 26, 2026. React's January 26, 2026 security-advisory update identifies `19.2.4` as the safe minimum on this release line, so this project uses a newer patched release.

## What The App Does

- Create, edit, complete, delete, star and manually reorder tasks.
- Add descriptions, categories, priorities, due dates, estimates and searchable tags.
- Break larger tasks into checklist subtasks with completion progress.
- Automatically create the next task when a daily, weekly or monthly recurring task is completed.
- Use smart views for today, upcoming, overdue and completed tasks.
- Filter by category or priority and sort by personal order, deadline, priority or name.
- See completion rate, tasks due today, overdue work and estimated open workload.
- Run configurable focus and break timers.
- Enable browser reminders for tasks due today while the application is open.
- Switch dark/light appearance and compact card layout.
- Export all tasks/settings as JSON and restore them later.
- Install/load the production application offline through a small service worker.
- Use keyboard shortcuts: `N` opens the composer and `/` moves focus to search.

All task information is stored in the browser's `localStorage`. There is no server and no account; data remains on the current device/browser unless exported.

## Project Structure

```text
ToDoApp/
|-- public/
|   |-- images/planora-hero.jpg   # Generated, optimized hero illustration
|   |-- manifest.webmanifest      # Installable app metadata
|   |-- sw.js                     # Offline caching service worker
|-- src/
|   |-- components/               # Small user-interface building blocks
|   |-- hooks/useLocalStorage.js  # Reusable browser persistence hook
|   |-- utils/taskUtils.js        # Task model, filters, dates and recurrence
|   |-- App.jsx                   # State and application behavior
|   |-- constants.js              # Shared options and defaults
|   |-- main.jsx                  # React entry point
|   |-- styles.css                # Responsive theme and layout
|-- eslint.config.js
|-- index.html
|-- package.json
```

The source includes targeted comments around important learning topics, such as local persistence, notifications and offline registration. Straightforward JSX is intentionally left self-explanatory so new developers can read the app without excessive noise.

## Requirements

Install a current Node.js version supported by Vite 8:

- Node.js `20.19+` or `22.12+`
- npm (included with Node.js)

Download Node.js from [nodejs.org](https://nodejs.org/) if `node --version` is not available in your terminal.

## Run Locally

From the project directory:

```bash
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`. Open it in a browser.

## Build And Preview

```bash
npm run lint
npm run build
npm run preview
```

`npm run build` creates an optimized production app in `dist/`. The service worker is intentionally registered only in a production build, so test install/offline behavior with `npm run build` followed by `npm run preview`.

## How The React Code Works

1. `App.jsx` owns tasks, settings, active view and interaction handlers.
2. `useLocalStorage` reads saved browser data once and saves updates with an effect.
3. `taskUtils.js` keeps non-visual rules out of components: task creation, due status, filters, statistics and recurrence.
4. Components receive data and callback props, which makes each file smaller and easier to learn.
5. React 19.2 `Activity` hides the task composer while preserving an unfinished draft in its component state.

## Data And Privacy

- Planora stores tasks in the browser keys `planora.tasks` and `planora.settings`.
- Clearing site storage deletes local task data.
- Use **Export JSON** before clearing browser data or moving devices.
- Imported JSON replaces current tasks/settings after validation that it contains a task list.
- Reminders use the browser Notification API and only run while this page is active or open.

## Customizing The App

- Add categories in `src/constants.js`.
- Change starter tasks in `seedTasks()` inside `src/utils/taskUtils.js`.
- Adjust colors and breakpoints with CSS variables in `src/styles.css`.
- Add new task fields in `createTask()`, then expose them in `TaskForm.jsx` and `TaskCard.jsx`.

## Asset Note

`public/images/planora-hero.jpg` is an original generated illustration created for this project with OpenAI's built-in image generation tool, then reduced to a web-friendly JPEG size for faster loading. Prompt concept: a dark, polished 3D productivity dashboard with checklist cards, timer, calendar and progress chart in mint/indigo tones, without text or logos.

## Official References

- React 19.2 release: <https://react.dev/blog/2025/10/01/react-19-2>
- React security update identifying safe `19.2.4`: <https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components>
- Vite 8 announcement (including React plugin v6 and Node support): <https://vite.dev/blog/announcing-vite8>
- Vite documentation: <https://vite.dev/guide/>
- React `Activity` reference: <https://react.dev/reference/react/Activity>
- React package versions: <https://www.npmjs.com/package/react>
- Vite package versions: <https://www.npmjs.com/package/vite>
