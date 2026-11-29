# API de FitVal

API REST del gimnasio FitVal con **NestJS** y **PostgreSQL**: planes, clases, monitores con sus especialidades y foto, registro y login con JWT, y permisos para el personal (`staff`).

## En internet

- **API:** https://api-fitval-victor.onrender.com (por ejemplo, [`/api/v1/health`](https://api-fitval-victor.onrender.com/api/v1/health) o [`/api/v1/plans`](https://api-fitval-victor.onrender.com/api/v1/plans))
- **Documentación (Swagger):** https://api-fitval-victor.onrender.com/docs

Está en el plan gratuito de Render, con la base de datos en Supabase. Si lleva más de 15 minutos sin usarse, la primera petición tarda alrededor de un minuto en despertarla.

## En local

Necesitas Node.js y Docker.

```bash
npm install
docker compose up -d                                   # PostgreSQL en el puerto 5433
docker exec -i postgres-fitval psql -U alumno -d fitval < database/schema.sql
cp .env.example .env                                   # y rellena DATABASE_URL y JWT_SECRET
npm run start:dev                                      # http://localhost:3000/api/v1/health
```

## Tests

```bash
npm test            # unitarios (también en el CI)
npm run test:e2e    # integración, con postgres-fitval arrancado
```
