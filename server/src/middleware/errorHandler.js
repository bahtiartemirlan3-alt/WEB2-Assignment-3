export function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let status = err.status || 500;
  let message = err.message || 'Internal server error';

  if (err.code === '23505') {
    status = 409;
    message = 'Resource already exists';
  } else if (err.code === '23503') {
    status = 400;
    message = 'Referenced resource does not exist';
  } else if (err.code === '22P02' || err.code === '23502' || err.code === '23514') {
    status = 400;
    message = 'Invalid input data';
  }

  if (status >= 500) {
    status = 500;
    message = 'Internal server error';
  }

  return res.status(status).json({
    error: {
      status,
      message,
    },
  });
}
