const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 3000;
const STATIC_DIR = "public";
const ALLOWED_ORIGINS = [
  "http://lokale-seite-eins:3000",
  "http://lokale-seite-zwei:3000",
];

const isRequestInBaseDir = (requestedPath, basePath) =>
  requestedPath.startsWith(basePath);

const setCorsHeaders = (req, res) => {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
};

const setCacheHeaders = (res, data) => {
  const fileHash = crypto.createHash("sha256").update(data).digest("hex");
  res.setHeader("ETag", fileHash);
  res.setHeader("Cache-Control", "public, max-age=31536000");
};

const handleCookies = (req, res) => {
  if (!req.headers.cookie || !req.headers.cookie.includes("uniqueId")) {
    const uniqueId = crypto.randomBytes(16).toString("hex");
    res.cookie("uniqueId", uniqueId, { httpOnly: true });
    console.log(`Set uniqueId cookie: ${uniqueId}`);
  } else {
    const match = req.headers.cookie.match(/uniqueId=([a-f0-9]{32})/);
    if (match) {
      console.log(`Received uniqueId cookie: ${match[1]}`);
    }
  }
};

const serveStaticFilesMiddleware = (baseDir = STATIC_DIR) => {
  return (req, res, next) => {
    const requestedPath = path.join(__dirname, req.path);
    const basePath = path.join(__dirname, baseDir);

    if (!isRequestInBaseDir(requestedPath, basePath)) {
      return next();
    }

    setCorsHeaders(req, res);

    fs.readFile(requestedPath, (err, data) => {
      if (err) {
        if (err.code === "ENOENT") {
          return next();
        }
        return next(err);
      }

      setCacheHeaders(res, data);
      handleCookies(req, res);

      fs.stat(requestedPath, (err, stats) => {
        if (!err && stats.mtime) {
          res.setHeader("Last-Modified", stats.mtime.toUTCString());
        }

        res.send(data);
      });
    });
  };
};

app.use(serveStaticFilesMiddleware());

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});