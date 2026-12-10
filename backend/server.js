const http = require("http");
const fs = require("fs");
const { stringify } = require("querystring");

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
      try {
        const respBody = JSON.parse(body);
        const parsedUrl = new URL (respBody.originalUrl);
        const allowedProtocols = ["http:", "https:"];

        console.log("Parsed protocol:", parsedUrl.protocol);
        console.log("Is allowed:", allowedProtocols.includes(parsedUrl.protocol));

        if(!allowedProtocols.includes(parsedUrl.protocol)){
          response.statusCode = 400;
          response.end("Unsupported URL protocol");
          return;
        }

        console.log("Original URL : ", respBody.originalUrl);
        
        response.statusCode = 200;
        response.end("POST received");
      } catch (error) {
        console.log("Error name:", error.name);
        response.statusCode = 400;
        response.end("Invalid JSON");
      }
    });

    // response.statusCode = 200;
    // response.end("POST Received ");
  } else {
    response.statusCode = 404;
    console.log(request.method, request.url);
    console.log("Not Found route executed");
    response.end("Not Found");
  }
});
server.listen(3000);
