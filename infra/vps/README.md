# Uniform.lk VPS deployment

**Host:** `root@187.127.113.23`  
**Path:** `/opt/uniformlk`  
**Domain:** `https://uniformlk.capricon.lk`  
**WordPress bind:** `127.0.0.1:8091` (proxied by host nginx)

## DNS (Cloudflare — `capricon.lk`)

Add an **A** record:

| Name | Type | Content | Proxy |
|------|------|---------|-------|
| `uniformlk` | A | `187.127.113.23` | DNS only (grey cloud) |

## Deploy

```bash
npm run deploy
```

## TLS certificate

After DNS propagates:

```bash
ssh root@187.127.113.23
sudo certbot certonly --nginx --expand \
  -d registry.elysiancrest.com \
  -d jetwing-ai.capricon.lk \
  -d supabase.jetwing-ai.capricon.lk \
  -d localstack.capricon.lk \
  -d uniformlk.capricon.lk
sudo nginx -t && sudo systemctl reload nginx
```

Nginx snippet: [uniformlk.nginx.conf](uniformlk.nginx.conf)

## Operations

```bash
cd /opt/uniformlk
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f wordpress
docker compose -f docker-compose.yml -f docker-compose.prod.yml restart
```
