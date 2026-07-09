# Uniform.lk VPS staging (decommissioned)

**Status:** Removed on 2026-07-08. Production is [https://uniform.lk](https://uniform.lk) on Hostinger — use `npm run deploy:hostinger`.

The former staging stack on `uniformlk.capricon.lk` (`187.127.113.23`) has been torn down:

- Docker containers `lanka_uniform_*` stopped and removed
- `/opt/uniformlk` deleted (~3.4 GB)
- Nginx vhost for `uniformlk.capricon.lk` removed from `edge.conf`

## Optional DNS cleanup

In Cloudflare for `capricon.lk`, you can delete the **A** record:

| Name | Type | Content |
|------|------|---------|
| `uniformlk` | A | `187.127.113.23` |

## Local development

Docker Compose in this repo is still for **local** work only:

```bash
npm run docker:up
open http://localhost:8091
```

Deploy to production:

```bash
npm run deploy:hostinger
```

See [infra/hostinger/README.md](../hostinger/README.md).

## Archive

Nginx backup before removal: `/root/edge.conf.bak-uniformlk-20260708` on the VPS (if still present).

The snippet file [uniformlk.nginx.conf](uniformlk.nginx.conf) is kept for reference only.
