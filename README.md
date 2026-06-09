# LocalSpotlight

**Helping small local businesses get discovered by people already out and about.**

LocalSpotlight combines digital screens in high-traffic hotspots (cafes, co-working spaces, transit hubs) with online promotion to put local businesses in front of potential customers exactly where and when they're most likely to stop in.

## Repository Structure

```
├── website/                  # Express.js web application
│   ├── server.js             # Main application server
│   ├── views/                # EJS templates (landing page, profiles, dashboard, screen test)
│   ├── public/               # Static assets (CSS, images)
│   │   ├── promo/            # Promo card images by category
│   │   ├── logo.png          # Primary logo
│   │   └── favicon.png       # Icon-only favicon
│   └── package.json          # Node dependencies
├── design/                   # Brand assets from Designer
│   ├── BRAND_GUIDELINES.md   # Full brand identity guidelines
│   ├── localspotlight-logo.png
│   ├── promo-card-*.png      # Category-specific promo card templates
│   └── venue-screen-mockup.png
├── pitch-deck/               # Outreach materials
│   ├── slide-deck.html       # Full 14-slide presentation (reveal.js)
│   ├── one-pager-venue.html  # Venue pitch
│   └── one-pager-business.html  # Business pitch
├── pilot-town/               # Boulder pilot strategy & outreach
│   ├── boulder-pilot-strategy.md
│   └── outreach-contact-list.csv
└── social-media/             # Social media strategy & content calendar
    └── social-strategy.md
```

## Quick Start

### Prerequisites
- Node.js 18+
- `team-db` CLI for database access (shared team database via Turso)

### Running the Web App

```bash
cd website
npm install
node server.js
```

The server starts on **http://localhost:3000**.

### Key Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page with intake form |
| `/businesses` | Directory of featured local businesses |
| `/business/:id` | Individual business profile |
| `/venues` | Information for potential venue partners |
| `/admin/login` | Admin dashboard (password: from `.env`) |
| `/screen-test/:venue_id` | Full-screen digital signage simulator |
| `/api/playlist/:venue_id` | JSON playlist for digital signage screens |
| `/api/venues` | List all active venues |

## Brand Identity

- **Primary Color:** Spotlight Amber `#FF8C00`
- **Dark:** Midnight Navy `#1A1A2E`
- **Background:** Warm White `#FFF9F0`
- **Font:** Inter (body), Outfit (display)
- **Tagline:** *"Discover What's Near You"*

Full brand guidelines: [`design/BRAND_GUIDELINES.md`](design/BRAND_GUIDELINES.md)

## Team

- **Web Developer** — Landing page, business profiles, admin dashboard, promo card API, digital signage screen test
- **Designer** — Brand identity, promo card templates, logo, visual assets
- **Marketing & Outreach** — Pitch materials, outreach lists, social media strategy, pilot strategy

## Pilot: Boulder, CO

Boulder is the pilot market with 10 venues, 20 businesses, and 15 placements already configured in the database. See [`pilot-town/boulder-pilot-strategy.md`](pilot-town/boulder-pilot-strategy.md) for the full rollout plan.