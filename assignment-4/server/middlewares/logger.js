module.exports = function logger(req, res, next) {
  res.on("finish", () => console.log(req.method, req.originalUrl.split("?")[0], res.statusCode));
  next();
};
