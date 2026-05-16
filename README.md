![Logo](./public/FFFFFF-1.png)
# Slooze take home challenge

**ROLE:** Software Engineer — Backend

Food ordering API with **RBAC** (Admin, Manager, Member) and **Re-BAC** (country-scoped access for India vs America).

For detailed information about the tech stack, project layout, API endpoints, and authentication, please see **[ARCHITECTURE.md](./ARCHITECTURE.md)**.

## Quick start

**API + UI together** (from repo root):

```bash
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
npm install   # installs concurrently at root
npm run dev
```

- API: **http://localhost:3000/api**
- UI: **http://localhost:3001**
- API Docs (Swagger): **http://localhost:3000/api/docs**

**API only:**

```bash
cd backend
npm install
npm run start:dev
```

Health check: `GET /api/health`

## Environment

| Variable | Default |
|----------|---------|
| `PORT` (API) | `3000` |
| `JWT_SECRET` | `acacijapacsppasckanjbaiucbuoa` |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000/api` |

