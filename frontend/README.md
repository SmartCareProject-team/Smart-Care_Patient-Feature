# SmartCare frontend

React website for the SmartCare patient module.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Mock mode

By default the site uses fake data, so it works without the backend: any email and password log in as the test patient (Sara Amri).

To use the real backend, create `frontend/.env.local` (never committed):

```
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:8080/api
```

Restart `npm run dev` after changing it. Docker Compose sets these values automatically.

## Stack

- **React** + **Vite**
- **Tailwind CSS** for styling. All colors and fonts are defined at the top of `src/index.css`: change `--color-brand-*` there to change the main color everywhere.
- **React Router** for pages, **Axios** for API calls (the JWT token is added automatically)
- Fonts: Source Serif 4 (titles), Hanken Grotesk (text), Bricolage Grotesque (SmartCare wordmark)
- Icons: Lucide

## Structure

```
src/
├── api/              one file per feature; each call has a mock version
├── auth/             login state and protected routes
├── components/
│   ├── ui/           shared building blocks: Button, Card, Field, Avatar, Toast, Modal...
│   └── layout/       sidebar layout and SmartCare wordmark
├── constants/        status and type labels
├── pages/            one folder per page
└── utils/            date formatting and medical helpers
```

## Photos

Doctor photos and the login photo are loaded from `public/images/`. See `public/images/README.txt` for the file names. If a photo is missing, the page shows initials or a plain panel instead.
