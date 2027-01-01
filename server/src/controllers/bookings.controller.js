import { createHttpError } from '../middleware/errorHandler.js';
import {
  createBooking,
  deleteBooking,
  getBookingById,
  listBookings,
  updateBooking,
} from '../models/bookings.model.js';

function parsePositiveId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    throw createHttpError(400, 'Invalid id parameter');
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw createHttpError(400, 'Invalid id parameter');
  }
  return id;
}

function parsePagination(query) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);

  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw createHttpError(400, 'Invalid page or limit query parameter');
  }
  return { page, limit };
}

function validateBookingPayload(body, { partial = false, existing = null } = {}) {
  const car_id = body.car_id !== undefined ? Number(body.car_id) : existing?.car_id;
  const customer_name =
    body.customer_name !== undefined ? String(body.customer_name).trim() : existing?.customer_name;
  const customer_email =
    body.customer_email !== undefined
      ? String(body.customer_email).trim()
      : existing?.customer_email;
  const rental_days =
    body.rental_days !== undefined ? Number(body.rental_days) : existing?.rental_days;
  const total_price =
    body.total_price !== undefined ? Number(body.total_price) : existing?.total_price;

  if (!partial || body.car_id !== undefined) {
    if (!Number.isInteger(car_id) || car_id <= 0) {
      throw createHttpError(400, 'car_id must be a positive integer');
    }
  }
  if (!partial || body.customer_name !== undefined) {
    if (!customer_name) throw createHttpError(400, 'customer_name is required');
  }
  if (!partial || body.customer_email !== undefined) {
    if (!customer_email || !customer_email.includes('@')) {
      throw createHttpError(400, 'Valid customer_email is required');
    }
  }
  if (!partial || body.rental_days !== undefined) {
    if (!Number.isInteger(rental_days) || rental_days <= 0) {
      throw createHttpError(400, 'rental_days must be a positive integer');
    }
  }
  if (!partial || body.total_price !== undefined) {
    if (typeof total_price !== 'number' || !Number.isFinite(total_price) || total_price <= 0) {
      throw createHttpError(400, 'total_price must be a positive number');
    }
  }

  return {
    car_id: Number(car_id),
    customer_name,
    customer_email,
    rental_days: Number(rental_days),
    total_price: Number(total_price),
  };
}

export async function indexBookings(req, res, next) {
  try {
    const pagination = parsePagination(req.query);
    const result = await listBookings(pagination);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function showBooking(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    const booking = await getBookingById(id);
    if (!booking) {
      throw createHttpError(404, 'Booking not found');
    }
    return res.status(200).json({ data: booking });
  } catch (err) {
    return next(err);
  }
}

export async function storeBooking(req, res, next) {
  try {
    const payload = validateBookingPayload(req.body);
    const created = await createBooking(payload);
    return res
      .status(201)
      .location(`/api/bookings/${created.id}`)
      .json({ data: created });
  } catch (err) {
    return next(err);
  }
}

export async function patchBooking(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    const existing = await getBookingById(id);
    if (!existing) {
      throw createHttpError(404, 'Booking not found');
    }
    const payload = validateBookingPayload(req.body, { partial: true, existing });
    const updated = await updateBooking(id, payload);
    return res.status(200).json({ data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function destroyBooking(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    const deleted = await deleteBooking(id);
    if (!deleted) {
      throw createHttpError(404, 'Booking not found');
    }
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}
