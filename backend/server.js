const http = require("http");
const fs = require("fs");
const { stringify } = require("querystring");
const { error } = require("console");
const nodecrypto = require("node:crypto");
const urlMappings = new Map();

const server = http.createServer((request, response) => {
  console.log(request.method, request.url);
  if (request.method === "GET" && request.url === "/") {
    response.statusCode = 200;
    console.log(request.method, request.url);
    const html = fs.readFileSync("frontend/index.html", "utf-8");
    response.end(html);
  } else if (request.method === "GET" && request.url == "/health") {
    response.statusCode = 200;
    console.log(request.method, request.url);
    response.end("OK");
  } else if (request.method === "GET" && request.url === "/script.js") {
    const scriptContent = fs.readFileSync("frontend/script.js", "utf-8");
    response.setHeader("Content-Type", "application/javascript");
    response.end(scriptContent);
  } else if (request.method === "POST" && request.url === "/api/urls") {
    console.log("POST/api/urls received");

    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("end", () => {
      console.log("complete request body : " + body);
      let respBody;
      try {
        respBody = JSON.parse(body);
      } catch (error) {
        response.statusCode = 400;
        response.end("==== INVALID JSON ====");
        return;
      }
      let parsedUrl;

      try {
        parsedUrl = new URL(respBody.originalUrl);
        console.log("Parsed protocol:", parsedUrl.protocol);
      } catch (error) {
        response.statusCode = 400;
        response.end("Invalid URL :: " + error);
        return;
      }

      const allowedProtocols = ["http:", "https:"];
      console.log("==== " + allowedProtocols);

      if (!allowedProtocols.includes(parsedUrl.protocol)) {
        response.statusCode = 400;
        response.end("Unsupported URL protocol");
        return;
      }

      console.log("Is allowed:", allowedProtocols.includes(parsedUrl.protocol));
      const shortCode = urlShortCode();

      console.log(`the short code is ${shortCode} `);

      const newSortCode = retry(shortCode);

      // if (newSortCode === null) {
      if (typeof newSortCode !== "string") {
        response.statusCode = 500;
        response.end("=== INTERNAL SERVER ERROR ===");
      } else {
        urlMappings.set(newSortCode, parsedUrl.toString());
        console.log(`Original url :: ${parsedUrl.toString()}`);

        console.log("list of Map :: ", urlMappings);

        response.statusCode = 201;
        response.end("POST received");
      }
    });
  } else {
    response.statusCode = 404;
    console.log(request.method, request.url);
    console.log("Not Found route executed");
    response.end("Not Found");
  }

  const urlShortCode = function urlBase64ShortCd() {
    const shortCode = nodecrypto.randomBytes(6).toString("base64url");
    return shortCode;
  };

  const retry = function retrySrtCode(code) {
    const maxRetry = 3;
    let retryCounter = 0;
    while (urlMappings.has(code) && retryCounter < maxRetry) {
      code = urlShortCode();
      retryCounter++;
    }

    if (!urlMappings.has(code)) {
      return code;
    }
    return null;
  };
});
server.listen(3000);
