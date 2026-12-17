const { MongoError } = require("mongodb");

// Express 5 forwards rejected async handlers here. Never echo credentials.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof MongoError) {
    return res.status(503).json({ detail: "Database unavailable. Try again." });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ detail: "Invalid request." });
  }
  res.status(500).json({ detail: "Could not process the request." });
}

module.exports = errorHandler;
