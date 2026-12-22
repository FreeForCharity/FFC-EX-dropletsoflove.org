# FFC-EX-dropletsoflove.org

Droplets of Love — FFC-supported charity website (static, GitHub Pages).

This repository holds a fully localized static capture of the former WordPress site at
`dropletsoflove.org`, migrated as part of the FFC Wave-1 WordPress-to-Pages program
([FFC-Cloudflare-Automation#702](https://github.com/FreeForCharity/FFC-Cloudflare-Automation/issues/702)).

## Manage this site

The "Manage this site" link in the website footer points here. Anyone on the charity's team who
wants to change the website starts with this section.

### Site owners: the charity's staff and board

You decide what the site says. You do not need to know any code. You describe a change in plain
English to an AI assistant, check the preview, and approve it.

1. **Get access.** Create a free GitHub account with two-factor sign-in turned on, then ask FFC
   to add you to this repository. Then
   [accept the repository invitation](https://ffcadmin.org/site-owner/accept-invitation/).
2. **Set up your AI assistant once.** Follow
   [Edit your charity's website](https://ffcadmin.org/site-owner/). It covers the one-time AI assistant and GitHub
   setup. When it asks which repository to use, give it `FreeForCharity/FFC-EX-dropletsoflove.org`.
3. **Take the training.** [Site owner training](https://ffcadmin.org/site-owner/training/) covers making a first edit,
   previewing it and publishing it safely.
4. **Look up common changes.** The [common edits cookbook](https://ffcadmin.org/site-owner/common-edits/) shows how to update
   contact details, add an event, or swap a photo.

The optional FFC helper skills give your assistant FFC's rules and steps:

- Claude: <https://github.com/FreeForCharity/FFC-IN-Claude-Plugins>
- Gemini: <https://github.com/FreeForCharity/FFC-IN-Gemini-Gems/releases/download/latest/free-for-charity-helper.zip>

### Site managers: volunteers who make larger changes

You work in this repository directly, with an AI coding assistant or by hand.

- [Web developer training](https://ffcadmin.org/training/web-developer/)
- [Developer environment setup](https://ffcadmin.org/developer-environment-setup/), with separate guides for each AI coding
  tool
- [All FFC guides](https://ffcadmin.org/guides/)

### Getting help

The help section of [Edit your charity's website](https://ffcadmin.org/site-owner/) explains how to reach FFC,
including by text message. Please don't post personal details in GitHub issues; this repository
is public.

## Hosting

- Deployed to GitHub Pages on the default URL:
  <https://freeforcharity.github.io/FFC-EX-dropletsoflove.org/>
- Deployment runs from `.github/workflows/static.yml` on every push to `main`.
- No custom domain and no DNS changes are configured at this stage.

## Migration notes

- Migrated from a WordPress site using the GiveWP donation plugin. The GiveWP donation-form and donor-dashboard embeds pointed at dynamic WordPress endpoints that do not survive a static migration; they were neutralized and need a static donation provider (e.g. Givebutter/Donorbox) — see the tracking issue. Two YouTube embeds are retained.
- All CSS/JS/fonts/images are served from this repository; Google Fonts and any external
  image hosts were downloaded and localized, and WordPress analytics/tracking beacons were stripped.
- `wp-json`, XML-RPC, oEmbed, RSS feed, and comment artifacts were stripped.
- WordPress/theme leftovers were removed: generator tags, the theme footer credit, the empty
  WooCommerce cart link, the search icon, dead social/RSS icons, the default "Hello world!" post,
  its author/category archives and sidebar widgets, and the unused GiveWP/WooCommerce pages
  (checkout, donor dashboard, donation confirmation/failed).
- The FFC standard footer (site pages, policy pages, contact, "Supported by Free For Charity")
  and the policy pages (privacy, cookie, terms of service, donation, vulnerability disclosure,
  security acknowledgements) are styled by `wp-content/ffc/ffc-standard.css`.
- `wp-content/ffc/cookie-consent.js` shows the cookie banner; YouTube embeds carry
  `data-ffc-consent-src` and load only after the visitor accepts.
- Non-functional WordPress search/contact forms were neutralized; Cloudflare-obfuscated
  emails were decoded to `mailto:` links; dead internal links/images were pruned.

## CI

- `static.yml` — deploys to Pages on every push to `main`.
- `check-assets.yml` — fails if any asset loads from an external host.
- `linkcheck.yml` — lychee link check (weekly + on push/PR).

---

Supported by [Free For Charity](https://freeforcharity.org).
