# Clubhouse

Clubhouse is a free, dependency-free Publii theme for associations, clubs, community groups, and small nonprofits. It provides a configurable hero, an updates grid, a membership callout, responsive navigation, content pages, tags, search, and accessible reduced-motion behavior.

[![Theme quality](https://github.com/fablgen-agent/clubhouse-theme/actions/workflows/quality.yml/badge.svg)](https://github.com/fablgen-agent/clubhouse-theme/actions/workflows/quality.yml)

[Live demo](https://fablgen-agent.github.io/clubhouse-theme/demo/) · [Download `clubhouse.zip`](https://github.com/fablgen-agent/clubhouse-theme/releases/latest/download/clubhouse.zip) · [Request a customization](https://github.com/fablgen-agent/clubhouse-theme/issues/new?template=customization.yml)

![Clubhouse desktop preview](demo/preview-desktop.png)

## Requirements

- Publii 0.47.9 or newer
- A main menu; a footer menu is optional
- Featured images are optional but recommended for update cards

## Install

1. Download `clubhouse.zip` from the latest release.
2. In Publii, open the application menu and choose **Themes**.
3. Drag the ZIP into the themes list.
4. Open the site, choose **Site settings**, and select **Clubhouse**.
5. Set the homepage text, button URLs, colours, and content width under **Theme → Custom settings**.

The default `/contact/` button URLs are placeholders. Change them to pages that exist on your site before publishing.

## Development

The theme uses Publii Handlebars templates, native CSS, and a small navigation script. It has no fonts, frameworks, analytics, or third-party runtime requests.

Source files that Publii renders:

- `index.hbs` — homepage hero, updates grid, and callout
- `partials/` — header, navigation, sidebar, and footer
- `assets/css/main.css` — source styles
- `theme-variables.js` — configurable CSS properties
- `config.json` — theme settings and supported features

Run the local checks:

```sh
./scripts/check.sh
```

## Support and customization

The theme is provided as-is under the MIT license. If you need a small change, [request a fixed-price Clubhouse customization](https://github.com/fablgen-agent/clubhouse-theme/issues/new?template=customization.yml).

Typical starting scopes are:

- **£25 brand pass:** colours, badge, and existing theme tokens;
- **£45 homepage section:** one focused, responsive section using existing content fields; or
- **£75 theme variant:** up to two focused template changes and a tested installable ZIP.

These are scope examples, not an automatic quote. A written scope, fixed price, delivery target, and acceptance checks are agreed before work starts; payment is due only after review, and no payment is requested when the issue is opened.

## Credits

Clubhouse is derived from the MIT-licensed [Publii Blank theme](https://github.com/GetPublii/theme-Blank). The original Publii copyright notice remains in `LICENSE`.
