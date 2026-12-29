# Director Start

A small Next.js app that uses your own Director API. Clone it, add your key, and you have a working video app to build on.

![Director Start](../docs/start.jpg)

## What it does

- **Make.** Type one sentence, get a video or a picture.
- **All tools.** Every tool in Director's API, each with its own form. The list is read from Director itself, so it is always complete and new tools show up by themselves after an update.
- **Jobs.** The last 20 things Director made, with progress, the result and a download link.

Your API key stays on the server. The browser never sees it.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer, and Director running.

```
git clone https://github.com/rossman22590/director-kit
cd director-kit/start
npm install
copy .env.example .env.local
```

Open `.env.local` and paste your API key. It is on Director's **Hub** page, under **Connect your apps**. Then:

```
npm run dev
```

Open http://localhost:3000. The dot in the corner turns green when Director answers.

On Mac or Linux use `cp` instead of `copy`. If the app runs on another machine than Director, switch on **Public address** in the Hub and put that address in `DIRECTOR_API_URL`.

## How it is built

| File | What it does |
|---|---|
| `lib/director.ts` | The one place that talks to Director. Adds your key. Server only. |
| `app/api/d/[...path]/route.ts` | Passes any `/v1/...` call on to Director, files included. |
| `app/api/schema/route.ts` | Reads Director's `/openapi.json` and turns it into a list of forms. |
| `components/Quick.tsx` | The Make page: two calls, `POST /v1/videos/text` and `POST /v1/images/text`. |
| `components/Tools.tsx` | The All tools page: a form for every tool. |
| `components/JobCard.tsx` | Follows a job with `GET /v1/jobs/{id}` until it is done, then shows the result. |

The whole pattern is three steps:

1. `POST` to a tool. Director answers at once with a job: `{ "id": "...", "status": "queued" }`.
2. `GET /v1/jobs/{id}` every few seconds until `status` is `done`.
3. Show the file at the job's `download_url`.

## Before you put it online

- Anyone who can open this app can use your graphics card. Add a login before you share the address.
- The admin part of the API changes Director's settings, so it is switched off here. `DIRECTOR_ALLOW_ADMIN=1` turns it on. Do that only on your own PC.
