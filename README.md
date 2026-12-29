# Director Kit

Public notes and helpers for **Director**, the desktop app that turns a Windows PC with an NVIDIA graphics card into your own video studio and video API.

Website, pricing and FAQ: **https://director.myapps.ai**

> This repository is new. For now it holds this page only. Guides and examples will be added here.

## What Director is

Director is a Windows app you install on your own PC. It sets up everything it needs by itself, then makes videos, music videos and pictures on your graphics card. Nothing is rendered in somebody else's cloud unless you choose to.

- **One-button setup.** Director installs its programs and downloads its models. You press one button and wait.
- **Create and Quickstart.** Type one sentence and get a video. No prompt knowledge needed.
- **Your own API.** Director runs an API on your PC, with your own API key, so your apps and agents can make videos too.
- **Public address.** One switch gives your API an address you can reach from anywhere. Every request still needs your key.
- **Helper PCs.** Add more PCs on your network so their graphics cards share the work.
- **Remote access.** See and control your other PCs from inside the app.
- **Updates.** The app tells you when a new version is ready. You choose when to install it.

## What you need

| | |
|---|---|
| System | Windows 10 or 11, 64-bit |
| Graphics card | NVIDIA. More memory on the card means more of Director's tools can run on it. |
| Disk | About 10 GB for the programs, 52 GB for the first video models, and about 400 GB for every model |
| Licence | A Director licence key, from the website |
| Claude | Your own Claude account. Director's AI writer uses it for scripts, prompts and lyrics. |

## Getting started

1. Buy a licence at https://director.myapps.ai and download the installer.
2. Run the installer and open Director.
3. Enter your licence key, pick **Main PC**, and press **Set up everything**.
4. When the Hub says **Running**, open **Quickstart** and make your first video.

Director keeps running by the clock when you close its window, so your API stays on. Right-click its icon there to quit.

## Using the API

Your API address and key are on the **Hub** page, under **Connect your apps**. The full reference, with examples, is inside the app under **API Docs** and **API reference**. The **Your agents** page shows how to connect Claude Code and other agents.

## Help

Questions and answers are at https://director.myapps.ai/faq.html. For anything else, use the contact form on the website.

## What this repository is not

Director is a paid, closed-source app. Its source code and models are not in this repository.
