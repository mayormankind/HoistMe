# HoistMe

A no-code portfolio builder for businesses. Pick a template, edit it in place and publish a portfolio for your business without writing code.

## Status

This is an unfinished prototype from 2023, last updated in July 2024. The landing page, dashboard and templates render, but sign up and sign in do not work yet. The buttons on those pages only link to the dashboard. The dashboard shows hardcoded sample data.

## What the app has

- Landing page: a hero with a typing animation, an About section, a Showcase of sample portfolios and a footer
- Sign up and login pages with email and password forms, a Google sign in button and a password reset page
- Dashboard: a welcome card, a saved draft and five template cards to choose from
- Template 1: a full portfolio page with header, services, samples and footer. Click the edit buttons to open modals for the header, body and samples
- Template 2: a second portfolio layout with a header and hero section
- Dark mode toggle and a custom Chakra UI theme

## Tech stack

- React 18 with Vite 4
- Chakra UI 2 for components
- React Router 6 for the pages
- Framer Motion for animations
- Firebase 10 for Auth, Firestore and Storage
- react-icons and react-toastify

## Run it locally

```bash
npm install
npm start
```

The app opens at `http://localhost:5173`.

Build it with:

```bash
npm run build
```

Preview the build with:

```bash
npm run serve
```

## Things that are not working yet

- Sign up does nothing. The create account function in `src/pages/landing/Signup.jsx` is commented out, the inputs have no save action and the Create your Account button only links to `/dashboard`.
- Login does nothing. The button in `src/pages/landing/Login.jsx` only links to `/dashboard`. There is no sign in check and no auth guard on the dashboard route.
- The dashboard is hardcoded. It says "Welcome back, Mankind243!" and shows the email mayowamakinde@gmail.com for every visitor. The Verify account button has no action.
- The Firebase helpers in `src/api/index.jsx` are all commented out except for a random colour helper. Only the Firebase config in `src/api/firebase.jsx` is live. It is hardcoded in the code instead of using environment variables.
- The dashboard lists five templates, but only two exist. Minimalist, Business, Photography, Developer and Designer all open either Template 1 or Template 2.
- The Showcase has six sample portfolios, but they all link to the same site, https://www.mankind-portfolio.vercel.app. Those links are commented out in the code.
- The About section has six feature cards, but "Accessible" is repeated four times with the same text.
- Template 1 still has Lorem ipsum text on its homepage. Template 2 repeats the landing page copy.
- The footer social links all point to http://github/mayormankind.com, which is not a real link.
- The Edit page in `src/pages/user/EditPage.jsx` is an empty stub with no route. There is no catch-all 404 route in `src/App.jsx` even though an ErrorPage exists.
- The test in `src/App.test.js` looks for "learn chakra" text that is not in the app. It imports a `./test-utils` file that does not exist.
- `index.html` still says the site was created with Create React App, even though the app now runs on Vite.
- Some images in `public/images` are very large, including dev.jpg at 3.7 MB, photography.jpg at 5.3 MB and tailor.jpg at 4.4 MB.
- No live site link is set on the repo and there is no deploy config.
