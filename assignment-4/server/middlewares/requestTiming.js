const onHeaders = require("on-headers");

function requestTiming(req, res, next) {
  const start = performance.now();
  res.set("Cache-Control", "no-store");
  onHeaders(res, () => {
    const elapsed = (performance.now() - start).toFixed(2);
    res.set("Server-Timing", "app;dur=" + elapsed);
  });
  next();
}

module.exports = requestTiming;
