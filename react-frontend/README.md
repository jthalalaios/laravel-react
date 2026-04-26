# React Node 20 Frontend (Separate Project)

This is a standalone React + Vite frontend that runs in Docker with Node.js 20 and talks to your Laravel API.

## 1) Start Laravel API stack

From repository root:

```bash
docker compose up --build -d
```

## 2) Start frontend container

```bash
docker compose up --build react-frontend
```

Frontend URL:
- http://localhost:5173

## 3) Configure API URL

Create `.env` from `.env.example` and set:

```env
VITE_API_URL=http://localhost:8080
```

The app posts to:
- `${VITE_API_URL}/api/login`

## 4) CORS on Laravel side

In Laravel `.env`, allow your frontend origin:

```env
FRONTEND_URLS=http://localhost:5173
```

Then clear config cache in Laravel container/app:

```bash
php artisan config:clear
```

## Notes

- This frontend is intentionally separate from Laravel app source.
- Its Docker service now lives in the root [docker-compose.yml](docker-compose.yml).
- It includes a simple login form for your first API route testing.
