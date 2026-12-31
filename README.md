# NC News

**Live site:** https://news.wsarkhan.com

A news site where you can browse articles by topic, sort them, vote, and post or delete comments.

- `backend/`: REST API built with Node.js, Express and PostgreSQL, developed test-first with Jest and Supertest
- `frontend/`: React app built with Vite, Tailwind CSS and shadcn/ui, tested with Vitest and Testing Library

The frontend components follow atomic design:

- `atoms/`: the smallest pieces, such as labels and images. `atoms/ui/` holds the shadcn/ui components.
- `molecules/`: atoms put together for one job, such as an article card
- `organisms/`: whole sections, such as the header or the comments

It started as my two Northcoders bootcamp projects, which I later combined and rebuilt with the help of Claude Code.

## Run it locally

You need Node.js 22.22.2+, 24.15+ or 26+, and a running PostgreSQL server that your user can create databases on.

1. Clone this repo, then install everything from its top folder:

   ```bash
   git clone https://github.com/WSarkhan/nc-news-fullstack.git
   cd nc-news-fullstack
   npm run install:all
   ```

2. Create `backend/.env.development`:

   ```
   PGDATABASE=nc_news
   PGHOST=/var/run/postgresql
   ```

   and `backend/.env.test`:

   ```
   PGDATABASE=nc_news_test
   PGHOST=/var/run/postgresql
   ```

   `PGHOST` is for Linux and WSL. It connects as your Linux user, with no password. On other systems, leave it out. If your server needs a login, set `PGUSER` and `PGPASSWORD` in your terminal, so that `setup-dbs` can use them too.

3. Create and fill the databases. `setup-dbs` deletes any existing `nc_news` and `nc_news_test` databases first.

   ```bash
   npm run setup-dbs
   npm run seed
   ```

4. Start both apps:

   ```bash
   npm run dev
   ```

   The site runs at http://localhost:5173 and the API at http://localhost:9090/api.

## Commands

| Command | What it does |
| :-- | :-- |
| `npm run dev` | Starts the API and the site |
| `npm test` | Runs the backend tests (needs PostgreSQL), then the frontend tests |
| `npm run build` | Builds the frontend |
| `npm run lint` | Lints the frontend |
| `npm run seed` | Resets the development database to the sample data |

All the tests also run before each commit, and on GitHub for every pull request, along with the lint and build.

## API

| Endpoint | Description |
| :-- | :-- |
| `GET /api` | Describes every endpoint |
| `GET /api/topics` | All topics |
| `GET /api/users` | All users |
| `GET /api/articles` | Articles, with `topic`, `sort_by`, `order`, `limit` and `p` (page) queries |
| `POST /api/articles` | Adds an article |
| `GET /api/articles/:article_id` | One article |
| `PATCH /api/articles/:article_id` | Changes an article's votes |
| `DELETE /api/articles/:article_id` | Deletes an article and its comments |
| `GET /api/articles/:article_id/comments` | An article's comments, newest first |
| `POST /api/articles/:article_id/comments` | Adds a comment |
| `PATCH /api/comments/:comment_id` | Changes a comment's votes |
| `DELETE /api/comments/:comment_id` | Deletes a comment |

## Deploy

Each folder deploys as its own project, for example on Vercel with the root directory set to `backend` or `frontend`.

| Project | Setting | Value |
| :-- | :-- | :-- |
| Backend | `NODE_ENV` | `production` |
| Backend | `DATABASE_URL` | PostgreSQL connection string |
| Backend | `CRON_SECRET` | A long random password for the nightly reset |
| Frontend | `VITE_API_URL` | The backend's address, ending in `/api` |

To fill the production database, put `DATABASE_URL` in `backend/.env.production` and run `npm run seed-prod --prefix backend`. This deletes and recreates every table.

There are no real accounts, so anyone can change the content. On Vercel, the live database goes back to the sample data every night, between 4 and 5 am UTC. `backend/vercel.json` sets the time, and the region the API runs in.

## Author

Ward Sarkhan: [GitHub](https://github.com/WSarkhan), [LinkedIn](https://www.linkedin.com/in/wsarkhan/)
