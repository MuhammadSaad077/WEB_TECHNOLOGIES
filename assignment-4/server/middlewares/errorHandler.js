module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = error.status || 500;
  let detail = status === 500 ? "Could not process the request." : error.message;
  if (error.code === 11000) {
    status = 409;
    detail = "This email, name or slug is already in use.";
  } else if (["ValidationError", "CastError", "MulterError"].includes(error.name) || error.type) {
    status = error.status || 400;
    detail = "Invalid request.";
  } else if (error.name.startsWith("Mongo")) {
    status = 503;
    detail = "Database unavailable. Try again.";
  }
  if (status === 500 && process.env.NODE_ENV !== "production") console.error(error.stack);
  if (req.originalUrl.startsWith("/api/")) return res.status(status).json({ detail });
  res.status(status).type("text").send(detail);
};
