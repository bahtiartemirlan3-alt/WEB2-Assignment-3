import { pool } from '../db.js';

export async function listBookings({ page, limit }) {
  const offset = (page - 1) * limit;

  const [rowsResult, countResult] = await Promise.all([
    pool.query(
      `SELECT
         b.id,
         b.car_id,
         b.customer_name,
         b.customer_email,
         b.rental_days,
         b.total_price,
         b.created_at,
         c.brand AS car_brand,
         c.model AS car_model
       FROM bookings b
       INNER JOIN cars c ON c.id = b.car_id
       ORDER BY b.id ASC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    ),
    pool.query('SELECT COUNT(*)::int AS total FROM bookings'),
  ]);

  return {
    data: rowsResult.rows,
    page,
    limit,
    total: countResult.rows[0].total,
  };
}

export async function getBookingById(id) {
  const result = await pool.query(
    `SELECT id, car_id, customer_name, customer_email, rental_days, total_price, created_at
     FROM bookings
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function createBooking({ car_id, customer_name, customer_email, rental_days, total_price }) {
  const result = await pool.query(
    `INSERT INTO bookings (car_id, customer_name, customer_email, rental_days, total_price)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, car_id, customer_name, customer_email, rental_days, total_price, created_at`,
    [car_id, customer_name, customer_email, rental_days, total_price]
  );
  return result.rows[0];
}

export async function updateBooking(id, { car_id, customer_name, customer_email, rental_days, total_price }) {
  const result = await pool.query(
    `UPDATE bookings
     SET car_id = $1,
         customer_name = $2,
         customer_email = $3,
         rental_days = $4,
         total_price = $5
     WHERE id = $6
     RETURNING id, car_id, customer_name, customer_email, rental_days, total_price, created_at`,
    [car_id, customer_name, customer_email, rental_days, total_price, id]
  );
  return result.rows[0] || null;
}

export async function deleteBooking(id) {
  const result = await pool.query(
    'DELETE FROM bookings WHERE id = $1 RETURNING id',
    [id]
  );
  return result.rowCount > 0;
}
