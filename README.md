# Reachora
Facebook Ads manager: Next.js 14 + TypeScript + Tailwind CSS, connected to the Meta Marketing API.

## Setup
1. Create a Business app at developers.facebook.com. Add Facebook Login for Business and Marketing API.
2. Add the OAuth redirect URI: http://localhost:3000/api/auth/meta/callback
3. `cp .env.example .env.local`, then fill in the App ID and Secret.
4. `npm install` and `npm run dev`, then open http://localhost:3000

## Pages
Dashboard (swipeable Budget / Daily spend / Results slider with 7D-14D-30D filter), Recommendations (Meta opportunity score and tips, dismiss), App lock (PIN) and dark mode in Settings, Campaigns + 4-step wizard (campaign, ad set, ad with image upload, review),
Audiences (customer list, lookalike), Creatives (image library), Reports (breakdowns, CSV export), Billing (balance, spending limit),
Tools (bulk pause/resume/duplicate/archive/delete, auto-pause rule, pixels), Settings, Support (rejected ads, FAQ).

## Notes
- Everything is created PAUSED. Use development mode with your own ad account until Meta approves ads_management.
- Wizard objectives: Traffic, Awareness, Engagement (Leads and Sales need a pixel or app, so they are not offered).
- Tokens are kept in an httpOnly cookie. Add a database before multi-user use.
