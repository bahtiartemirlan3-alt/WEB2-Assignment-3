# Rent Cars Backend Service

## Database Setup

1. Create the database in PostgreSQL:
   ```bash
   createdb rent_cars_db
   ```
2. Apply schema and seed data:
   ```bash
   psql "$DATABASE_URL" -f db/schema.sql
   psql "$DATABASE_URL" -f db/seed.sql
   ```

## Environment Variables

Copy `.env.example` to `.env` and set your values:

- `PORT` — HTTP port for the API server (default `3000`).
- `DATABASE_URL` — PostgreSQL connection string.
- `FX_API_URL` — Exchange rate endpoint URL.

## Running the Server

```bash
npm install
npm run dev
```

## Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/cars` | Paginated list of cars (`?page=&limit=`) |
| `GET` | `/api/cars/:id` | Get a single car by ID |
| `GET` | `/api/cars/:id/bookings` | Get bookings joined with car details |
| `POST` | `/api/cars` | Create a new car (`201` + `Location`) |
| `PATCH` | `/api/cars/:id` | Update an existing car |
| `DELETE` | `/api/cars/:id` | Delete a car (`204`) |
| `GET` | `/api/bookings` | Paginated list of bookings (`?page=&limit=`) |
| `GET` | `/api/bookings/:id` | Get a single booking by ID |
| `POST` | `/api/bookings` | Create a booking (`201` + `Location`) |
| `PATCH` | `/api/bookings/:id` | Update a booking |
| `DELETE` | `/api/bookings/:id` | Delete a booking (`204`) |
| `GET` | `/api/rates/usd` | Fetch USD exchange rates from external API |
