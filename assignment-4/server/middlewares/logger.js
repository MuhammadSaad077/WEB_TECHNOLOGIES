module.exports = function logger(req, res, next) {
  if (process.env.NODE_ENV !== "test") {
    res.on("finish", () => console.log(req.method, req.originalUrl.split("?")[0], res.statusCode));
  }
  next();
};
