# PitchBid — Live Football Auction & Simulation Arena

A free, real-time multiplayer football auction, squad tactics, and match simulation game built with **React 19, Vite, Express 5, and Socket.IO**. Deployable in one step on **Render** with zero external database or API keys required.

## Highlights

- **740 Curated Current Stars & All-Time Legends** across 9 pools (Global, Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Champions League, World Cup, South America).
- **740/740 Real Player Portraits & Real Stadium Photography**: Every single player features a verified real portrait cached locally in `public/players/` (via Wikimedia Commons / Wikipedia), paired with real Santiago Bernabéu, Allianz Arena, Wembley, and FIFA World Cup Trophy photography in `public/images/`. Real faces stay 100% sharp and uncovered even in Blind Mode (only ratings/stats hide until `SOLD!`).
- **Studio Broadcast UI & Keyboard Shortcuts**: Fanned 3-card collector stack, Players Scouting Dossier modal (`Esc` to close), overlapping star avatars on all 9 league pool cards, club-color ambient glow + jersey number watermarks + micro-stat bars on every card, wave stepper (`GK → DEF → MID → FWD`), quick-bid keys **`1–4`** (`+1/+2/+5/+10`) and **`P`** to Pass.
- **Automated Tournament & Live Match Replay**: League, Double Round-Robin, and League + Knockouts run automatically with `Watch Live Replay` (`1x / 2x` speed), ticking clock, goal horn SFX, xG, possession, momentum bars, and head-to-head radar comparisons.
- **Upgraded Blind Mystery Mode**: Sleek frosted eye-closed visors hide ratings & stats during bidding, then trigger a dramatic **3D card flip reveal** when the `SOLD!` gavel drops.
- **Real-Time Multiplayer Rooms (2–10 Managers)** with 5-character room codes, shareable `?room=CODE` invite links, live bid countdowns, hard budget guards, host Pause/Resume & Settle Now controls, and **smart AI Bot managers** (`Big Spender`, `Value Hunter`, `Scout`, `Tactician`).
- **10 Tactical Formations & Interactive SVG Pitch**: Click any two players to swap slots with live position-fit rings (`Perfect`, `Natural`, `Good`, `Out of Pos`, `Wrong GK`).
- **Attribute-Driven Match Engine**: Combines `PAC/SHO/PAS/VIS/DEF/PHY` (and GK stats), Mentality (`Cautious / Balanced / Aggressive`), Playing Style (`Tiki-taka / Counter-attack / Down the wings / Long ball`), chemistry links, xG, possession, momentum bars, commentary, extra time & penalty shootouts.
- **Daily Boss Challenge**: Seeded daily squad-building puzzle vs. a Boss XI (Best-of-3 series with local streak tracking).
- **Player Scouting & Head-to-Head Compare** with hexagonal radar charts.
- **Synthesized Web Audio SFX** (bid pop, countdown ticks, gavel SOLD chord, goal horn).

## Run Locally

```bash
npm install
npm run build
npm start
```

Open `http://localhost:3000`.

## Deploy on Render (Free Tier)

1. Push this `pitchbid` folder to a GitHub repository.
2. On [Render](https://dashboard.render.com), click **New → Blueprint** (it automatically reads `render.yaml`) **or** click **New → Web Service** with:
   - **Runtime:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
   - **Plan:** Free
3. Render provides `PORT` automatically and serves both the HTTP API, Socket.IO WebSockets, and the compiled React frontend from one single service!
