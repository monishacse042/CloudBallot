# API
All routes except health and auth need `Authorization: Bearer <token>`.

| Method | Path | Access |
|---|---|---|
| GET | /api/health | public |
| POST | /api/auth/register, /api/auth/login | public |
| GET, PUT | /api/me | user |
| GET | /api/dashboard/summary | user |
| PATCH | /api/students/{id}/status | admin |
| GET | /api/activity | admin |
| GET | /api/elections, /api/candidates (`page,size,q`; `status` or `election_id`) | user |
| GET | /api/elections/{id}, /api/candidates/{id} | user |
| POST, PUT, DELETE | /api/elections, /api/candidates (`/{id}`) | admin |
| GET, PUT, DELETE | /api/students (`/{id}`) | admin |
