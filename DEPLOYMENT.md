# Deployment (nginx – frontend + backend on same server)

Both frontend and backend are hosted behind **nginx** on the same server. No third‑party hosting.

## What is already done in the app

- **Frontend:** In production it uses the same domain for API calls (e.g. `https://hydrologyapi.cird.co.in/api/...`). No `NEXT_PUBLIC_API_URL` needed when everything is behind nginx.
- **Backend:** CORS allows `https://hydrologyapi.cird.co.in`.

## What you need on the server

### 1. Build frontend (no env needed)

```bash
cd frontend
npm run build
```

You do **not** need to set `NEXT_PUBLIC_API_URL` when both apps are behind nginx on the same domain.

### 2. Configure nginx

Nginx must:

- Serve the frontend (static files or proxy to `next start`).
- Proxy `/api/` to your Express backend (e.g. `http://127.0.0.1:4000`).

Use **[nginx.example.conf](nginx.example.conf)** in this repo as a reference. Important part:

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:4000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Adjust:

- `server_name` to your domain (e.g. `hydrologyapi.cird.co.in`).
- `proxy_pass` port if your backend does not run on 4000.
- `root` (or proxy to Next) to where your frontend build is deployed.

### 3. Run backend

Ensure the Node backend is running (e.g. with pm2 or systemd) and listening on the port used in nginx (e.g. 4000).

### 4. Reload nginx

After editing the config:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## Summary

| Step | Action |
|------|--------|
| 1 | Build frontend: `cd frontend && npm run build` (no env vars). |
| 2 | Deploy frontend build to the path nginx uses (e.g. `out/` or run `next start` and proxy to it). |
| 3 | Add/update nginx: proxy `/api/` to backend (e.g. `http://127.0.0.1:4000`). |
| 4 | Run backend (e.g. pm2) and reload nginx. |

No CORS or `NEXT_PUBLIC_API_URL` setup is needed when the browser talks only to your domain and nginx forwards `/api` to the backend.
