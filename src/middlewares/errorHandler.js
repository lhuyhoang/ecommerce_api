export const notFound = (req, res, next) => {
  const error = new Error(`Route không tồn tại: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      status: 'error',
      message: `${field} đã tồn tại.`,
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      status: 'error',
      message: messages.join(', '),
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      status: 'error',
      message: 'ID không hợp lệ.',
    });
  }

  res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Lỗi server nội bộ.',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
