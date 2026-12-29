<h1 align="center">Director Kit</h1>

<p align="center"><b>Your PC is a video studio. Your PC is a video API.</b><br>
Films, music videos and pictures, made on your own graphics card. No per-video bill. No upload queue. Nobody else's cloud.</p>

<p align="center">
<a href="https://director.myapps.ai"><b>Get Director</b></a> ·
<a href="start"><b>Starter app</b></a> ·
<a href="https://director.myapps.ai/faq.html"><b>FAQ</b></a>
</p>

![The starter app, showing one of Director's tools](docs/start.jpg)

## The idea

Most AI video runs on somebody else's computers. You pay per clip, you wait in their line, and your ideas pass through their servers.

**Director** turns that around. It is a Windows app that installs a full video engine on your own PC and puts an API in front of it. You type a sentence and get a video. Your apps and agents call the same API and get videos too. The work happens on the graphics card under your desk.

This repository is the open part: a starter app and notes for building on Director's API.

## Clone this, get a video app

The [`start`](start) folder is a small Next.js app. Add your API key and it runs.

```
git clone https://github.com/rossman22590/director-kit
cd director-kit/start
npm install
copy .env.example .env.local
npm run dev
```

- **Make.** One sentence in, one video or picture out.
- **All tools.** A form for every tool in the API, more than 190 of them. The list is read live from your Director, so it is never out of date.
- **Jobs.** Progress, results and downloads for everything you made.

Your key stays on the server. Fork it and build your own product on top.

## What the API can make

| | |
|---|---|
| **Video** | From a sentence, from a picture, or from reference pictures of your characters |
| **Film** | Multi-clip films with a storyboard you approve first |
| **Music video** | From your own song, with lip-sync |
| **Pictures** | New pictures, edits and swaps |
| **Commercials and series** | Ready-made ad recipes and episodes that keep the same cast |
| **Finishing** | Upscale, face fixes, lip fixes, captions, cuts and joins |
| **Sound** | Voice-overs, music and sound for a finished video |

Every one of these is one call, and every call works the same way:

```
POST /v1/videos/text   { "prompt": "A red fox runs through fresh snow at sunrise" }
  -> { "id": "a1b2c3d4e5f6", "status": "queued" }

GET  /v1/jobs/a1b2c3d4e5f6
  -> { "status": "done", "download_url": "..." }
```

Learn that once and you can use all of it.

## What Director does for you

- **Sets itself up.** One button installs the programs and downloads the models.
- **Runs beside what you have.** Already use ComfyUI? Director keeps its own copy and leaves yours alone.
- **Reaches the internet when you want.** One switch gives your API a public address. Every request still needs your key.
- **Grows with your hardware.** Add helper PCs on your network and their graphics cards share the work.
- **Stays on.** Close the window and it keeps running by the clock, so your API keeps answering.

## What you need

| | |
|---|---|
| System | Windows 10 or 11, 64-bit |
| Graphics card | NVIDIA. More memory on the card means more of the tools can run on it. |
| Disk | About 10 GB for the programs, 52 GB for the first video models, about 400 GB for every model |
| Licence | A Director licence key, from [director.myapps.ai](https://director.myapps.ai) |
| Claude | Your own Claude account. Director's AI writer uses it for scripts, prompts and lyrics. |

## Honest notes

- Director is a paid, closed-source app. Its source code and models are not in this repository.
- Speed depends on your graphics card. A bigger card renders faster and can run more of the tools.
- You pay for the licence and your own electricity. Rendering on your PC has no per-video fee. A few optional tools use paid cloud services, and they are off until you switch them on.

## Share what you make

Built something on Director? Open an issue and show it. The best ones get linked here.

If this is useful to you, a star helps other people find it.
