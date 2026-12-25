import multer from 'multer';

export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Each evidence image must be 5MB or smaller.'
        : err.code === 'LIMIT_FILE_COUNT'
          ? 'You can upload up to 5 images per complaint.'
          : err.message;
    return res.status(400).json({ message });
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ message: `A record with this ${field} already exists.` });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid identifier format.' });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('[Error]', err);
  }
  return res.status(statusCode).json({
    message: statusCode >= 500 ? 'Something went wrong on the server.' : err.message,
  });
}
