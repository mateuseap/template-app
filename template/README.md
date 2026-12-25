<div align="center">

# {{title}}

**{{about}}**

[![Ship](https://github.com/mateuseap/{{name}}/actions/workflows/ship.yml/badge.svg)](https://github.com/mateuseap/{{name}}/actions/workflows/ship.yml)
![license](https://badgen.net/badge/license/MIT/6b6657)

</div>

---

## Why {{title}}?

Write here the scene before the feature: who has the problem, and what they do today without this.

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

## Address and operation

Everything that is not code lives in [Core](https://core.lab.mateuseap.com): its addresses, who may open it, whether search engines may list it, its size, turning it off, its backups and its versions. The file behind it is [`apps/{{name}}/app.yaml`](https://github.com/mateuseap/homelab/blob/main/apps/{{name}}/app.yaml).

When the address only opens with Google, each request arrives with the e-mail of the person in `X-Auth-Request-Email`. Visitors of a public address cannot send that header: it is removed at the door.

## License

[MIT](LICENSE)
