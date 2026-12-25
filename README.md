<div align="center">

# 🧩 template-app

**A page, an API and a database, as one container.**
React 19 · Halora · Hono · PostgreSQL · 34 MB of memory at rest

[![Ship](https://github.com/mateuseap/template-app/actions/workflows/ship.yml/badge.svg)](https://github.com/mateuseap/template-app/actions/workflows/ship.yml)
![license](https://badgen.net/badge/license/MIT/6b6657)

<img src="template/start.webp" width="760" alt="The first page of a new project, dark on a computer and light on a phone: its name, a list that saves in the database, and which files to open first" />

</div>

---

## Why a template?

The first day of a project goes to things that have nothing to do with it: a Dockerfile, a workflow, a certificate, a place for the password of the database. By the time there is an address, the idea is cold.

This is a full app with that day already done. Fill one form in [Core](https://core.lab.mateuseap.com/new), press Create on GitHub, and the new repository names itself, builds, and opens at its own address with HTTPS, database, metrics and a copy every night.

## The look

The page is built on [Halora](https://designsystem.lab.mateuseap.com), the design system behind the other sites of the house: light and dark, glass, motion that respects who asked for less, and components ready to use as plain classes (`ha-button`, `ha-card`, `ha-input`). There is nothing to design before the first useful page.

What changes from one project to another is a number. `hue` in `project.json` moves every colour of the page, its buttons, its lights and its icon. It is born from the name of the project, so two of them rarely start alike, and the first page has a slider to choose another. Only the hue moves, never the lightness, and a test tries the 360 of them against the contrast that [WCAG AA](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) asks for, so there is no wrong choice.

## What is guaranteed

- Every text can be read, in light and in dark, whatever the colour of the project.
- The image starts against a real PostgreSQL, with its migrations, before it is published.
- What is wrong is refused with a sentence, never with a 500.
- Metrics are counted by route, never by address.
- The container runs without root, without capabilities and with a read-only disk, in the tests and on the server.
- Every action of the build is pinned to a commit, and one pull request a month brings the updates.

## How a project is born from it

1. GitHub copies this repository, and the first push starts [Ship](.github/workflows/ship.yml).
2. The job `setup` runs [`template/setup.mjs`](template/setup.mjs): name, title, colour and README become the project's own, and the folder `template/` disappears.
3. The image is tested and published. The [app chart](https://github.com/mateuseap/homelab/tree/main/charts/app) in homelab does the rest.

Without Core it is still an ordinary template: press **Use this template** and the first three steps happen the same way.

## Quick start

```bash
npm install
docker compose up -d && cp .env.example .env    # the database. Without it, everything stays in memory
npm run dev      # page on http://localhost:5173, API on 8080
npm test         # types, build, and the API from outside
```

## Where things are

| File | What it is |
|--|--|
| `client/src/App.tsx` | The page |
| `client/src/brand.css` | The colours and the letters, on top of Halora |
| `client/src/api.ts` | The only place that talks to the server |
| `server/items.ts` | An example of a resource. Copy it, then delete it |
| `server/migrations/` | One SQL file for each change. Each runs once, at the start |
| `server/app.ts` | Routes, headers and what happens when something breaks |
| `project.json` | Name, sentence and hue. The title, the icon and every colour come from here |

## Architecture

One container on port 8080, without root and with a read-only disk. Everything around it (address, certificate, database, backup) is declared in [homelab](https://github.com/mateuseap/homelab), not here.

```mermaid
flowchart LR
  visitor([Visitor]) -->|HTTPS| traefik[Traefik]
  traefik --> app[Node, port 8080]
  app -->|page| visitor
  app -->|SQL| db[(PostgreSQL)]
  prom[Prometheus] -->|/metrics| app
  db -->|every night| copy[(Backup)]
```

## Configuration

| Variable | What it is | Who sets it |
|--|--|--|
| `DATABASE_URL` | Where the database is. Empty means memory | The server at home, when the project has a database |
| `PUBLIC_URL` | The main address, with `https://` | The server at home |
| `PORT` | 8080 by default | You, if you need it |

## From a push to the address

1. A push to `main` starts [Ship](.github/workflows/ship.yml). The tests run inside the build, so an image that fails them never exists.
2. The image starts the way the server starts it (no root, read-only disk, a real database) and has to answer.
3. It goes to `ghcr.io`. The server at home notices the new image within minutes and changes it without a gap.

To go back, revert the commit and push.

When a package or the base has a known vulnerability, Core shows it and offers the repair: [Fix vulnerabilities](.github/workflows/fix.yml) updates what has a fix, tests it and builds the image again.

## Stack

|  |  |
|--|--|
| **Page** | React 19, TypeScript 7, [Halora](https://designsystem.lab.mateuseap.com) 0.4 |
| **API** | Hono on Node 26, which runs the TypeScript as it is |
| **Database** | PostgreSQL 16, with plain SQL and numbered migrations |
| **Metrics** | `prom-client`, on `/metrics` |
| **Tests** | Node's own runner, in memory and against a real database |

## The other templates

[template-site](https://github.com/mateuseap/template-site) · [template-api](https://github.com/mateuseap/template-api)

## License

[MIT](LICENSE)
