import { pool } from '../db.js';

export async function listCars({ page, limit }) {
  const offset = (page - 1) * limit;

  const [rowsResult, countResult] = await Promise.all([
    pool.query(
      `SELECT id, vin, brand, model, daily_rate, status, created_at
       FROM cars
       ORDER BY id ASC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    ),
    pool.query('SELECT COUNT(*)::int AS total FROM cars'),
  ]);

  return {
    data: rowsResult.rows,
    page,
    limit,
    total: countResult.rows[0].total,
  };
}

export async function getCarById(id) {
  const result = await pool.query(
    `SELECT id, vin, brand, model, daily_rate, status, created_at
     FROM cars
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function createCar({ vin, brand, model, daily_rate, status }) {
  const result = await pool.query(
    `INSERT INTO cars (vin, brand, model, daily_rate, status)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, vin, brand, model, daily_rate, status, created_at`,
    [vin, brand, model, daily_rate, status]
  );
  return result.rows[0];
}

export async function updateCar(id, { vin, brand, model, daily_rate, status }) {
  const result = await pool.query(
    `UPDATE cars
     SET vin = $1,
         brand = $2,
         model = $3,
         daily_rate = $4,
         status = $5
     WHERE id = $6
     RETURNING id, vin, brand, model, daily_rate, status, created_at`,
    [vin, brand, model, daily_rate, status, id]
  );
  return result.rows[0] || null;
}

export async function deleteCar(id) {
  const result = await pool.query(
    'DELETE FROM cars WHERE id = $1 RETURNING id',
    [id]
  );
  return result.rowCount > 0;
}

export async function getCarBookings(carId) {
  const result = await pool.query(
    `SELECT
       b.id,
       b.car_id,
       b.customer_name,
       b.customer_email,
       b.rental_days,
       b.total_price,
       b.created_at,
       c.brand,
       c.model,
       c.vin
     FROM bookings b
     INNER JOIN cars c ON c.id = b.car_id
     WHERE b.car_id = $1
     ORDER BY b.id DESC`,
    [carId]
  );
  return result.rows;
}
