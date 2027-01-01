import { createHttpError } from '../middleware/errorHandler.js';

export async function getUsdRates(req, res, next) {
  const apiUrl = process.env.FX_API_URL || 'https://open.er-api.com/v6/latest/USD';

  try {
    const response = await fetch(apiUrl, {
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      throw createHttpError(502, 'External currency provider failed');
    }

    const payload = await response.json();
    const rates = payload?.rates;

    if (!rates || typeof rates.KZT !== 'number' || typeof rates.EUR !== 'number') {
      throw createHttpError(502, 'Invalid external currency response');
    }

    return res.status(200).json({
      base: 'USD',
      rates: {
        KZT: rates.KZT,
        EUR: rates.EUR,
      },
    });
  } catch (err) {
    if (err.status === 502) {
      return next(err);
    }
    return next(createHttpError(502, 'External currency service unavailable'));
  }
}
