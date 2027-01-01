import { createHttpError } from '../middleware/errorHandler.js';
import {
  createCar,
  deleteCar,
  getCarBookings,
  getCarById,
  listCars,
  updateCar,
} from '../models/cars.model.js';

const ALLOWED_STATUSES = new Set(['available', 'rented', 'maintenance']);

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

function validateCarPayload(body, { partial = false, existing = null } = {}) {
  const vin = body.vin !== undefined ? String(body.vin).trim() : existing?.vin;
  const brand = body.brand !== undefined ? String(body.brand).trim() : existing?.brand;
  const model = body.model !== undefined ? String(body.model).trim() : existing?.model;
  const rawRate = body.daily_rate !== undefined ? Number(body.daily_rate) : existing?.daily_rate;
  const status =
    body.status !== undefined
      ? String(body.status).trim()
      : existing?.status ?? 'available';

  if (!partial || body.vin !== undefined) {
    if (!vin) throw createHttpError(400, 'vin is required');
  }
  if (!partial || body.brand !== undefined) {
    if (!brand) throw createHttpError(400, 'brand is required');
  }
  if (!partial || body.model !== undefined) {
    if (!model) throw createHttpError(400, 'model is required');
  }
  if (!partial || body.daily_rate !== undefined) {
    if (typeof rawRate !== 'number' || !Number.isFinite(rawRate) || rawRate <= 0) {
      throw createHttpError(400, 'daily_rate must be a positive number');
    }
  }
  if (!ALLOWED_STATUSES.has(status)) {
    throw createHttpError(400, 'Invalid status value');
  }

  return {
    vin,
    brand,
    model,
    daily_rate: Number(rawRate),
    status,
  };
}

export async function indexCars(req, res, next) {
  try {
    const pagination = parsePagination(req.query);
    const result = await listCars(pagination);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function showCar(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    const car = await getCarById(id);
    if (!car) {
      throw createHttpError(404, 'Car not found');
    }
    return res.status(200).json({ data: car });
  } catch (err) {
    return next(err);
  }
}

export async function storeCar(req, res, next) {
  try {
    const payload = validateCarPayload(req.body);
    const created = await createCar(payload);
    return res
      .status(201)
      .location(`/api/cars/${created.id}`)
      .json({ data: created });
  } catch (err) {
    return next(err);
  }
}

export async function patchCar(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    const existing = await getCarById(id);
    if (!existing) {
      throw createHttpError(404, 'Car not found');
    }
    const payload = validateCarPayload(req.body, { partial: true, existing });
    const updated = await updateCar(id, payload);
    return res.status(200).json({ data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function destroyCar(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    const deleted = await deleteCar(id);
    if (!deleted) {
      throw createHttpError(404, 'Car not found');
    }
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

export async function showCarBookings(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    const car = await getCarById(id);
    if (!car) {
      throw createHttpError(404, 'Car not found');
    }
    const bookings = await getCarBookings(id);
    return res.status(200).json({
      car,
      data: bookings,
    });
  } catch (err) {
    return next(err);
  }
}
