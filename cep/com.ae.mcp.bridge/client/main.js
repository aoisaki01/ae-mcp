/* AE MCP Bridge — CEP Node.js Local IPC Server (127.0.0.1 only) */
(function () {
  "use strict";

  var http = require("http");
  var fs = require("fs");
  var path = require("path");
  var os = require("os");
  var crypto = require("crypto");

  var CANDIDATE_PORTS = process.env.AE_MCP_PORT
    ? [parseInt(process.env.AE_MCP_PORT, 10), 48152, 47152, 39152, 0]
    : [48152, 47152, 39152, 49152, 0];
  var portIdx = 0;
  var PORT = CANDIDATE_PORTS[0];
  var HOST = "127.0.0.1";
  var TOKEN = process.env.AE_MCP_TOKEN || crypto.randomBytes(24).toString("hex");

  var statusEl = document.getElementById("status");
  var endpointEl = document.getElementById("endpoint");
  var sessionEl = document.getElementById("sessionFile");
  var logEl = document.getElementById("log");

  function addLog(msg) {
    var line = "[" + new Date().toLocaleTimeString() + "] " + msg;
    if (logEl) {
      logEl.textContent = (line + "\n" + logEl.textContent).slice(0, 6000);
    }
  }

  function setStatus(text, isErr) {
    if (statusEl) {
      statusEl.textContent = text;
      statusEl.className = isErr ? "badge err" : "badge";
    }
  }

  function getSessionPath() {
    var localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
    var dir = path.join(localAppData, "ae-mcp");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return path.join(dir, "session.json");
  }

  function writeSessionFile() {
    var sessionPath = getSessionPath();
    var info = {
      host: HOST,
      port: PORT,
      token: TOKEN,
      pid: process.pid,
      startedAt: new Date().toISOString()
    };
    fs.writeFileSync(sessionPath, JSON.stringify(info, null, 2), "utf8");
    if (sessionEl) sessionEl.textContent = sessionPath;
  }

  function evalScriptAsync(script) {
    return new Promise(function (resolve, reject) {
      if (!window.__adobe_cep__ || typeof window.__adobe_cep__.evalScript !== "function") {
        reject(new Error("CEP runtime __adobe_cep__.evalScript unavailable"));
        return;
      }
      try {
        window.__adobe_cep__.evalScript(script, function (result) {
          resolve(result);
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  // Ensure host ExtendScript files are loaded (defensive reload if ScriptPath wasn't evaluated yet)
  function ensureHostLoaded() {
    var extRoot = __dirname ? path.resolve(__dirname, "..") : "";
    var hostIndex = path.join(extRoot, "host", "index.jsx").replace(/\\/g, "\\\\");
    var check = "(typeof AEMCP !== 'undefined' && typeof AEMCP.dispatch === 'function') ? 'OK' : ($.evalFile('" + hostIndex + "'), 'RELOADED')";
    return evalScriptAsync(check);
  }

  var server = http.createServer(function (req, res) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");

    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200);
      res.end(JSON.stringify({ ok: true, service: "ae-mcp-bridge", port: PORT }));
      return;
    }

    if (req.method !== "POST" || req.url !== "/rpc") {
      res.writeHead(404);
      res.end(JSON.stringify({ ok: false, error: { code: "NOT_FOUND", message: "Use POST /rpc or GET /health" } }));
      return;
    }

    var reqToken = req.headers["x-ae-mcp-token"];
    if (reqToken !== TOKEN) {
      res.writeHead(401);
      res.end(JSON.stringify({ ok: false, error: { code: "UNAUTHORIZED", message: "Invalid X-AE-MCP-Token" } }));
      return;
    }

    var chunks = [];
    req.on("data", function (c) { chunks.push(c); });
    req.on("end", function () {
      var rawBody = Buffer.concat(chunks).toString("utf8");
      var payload;
      try {
        payload = JSON.parse(rawBody);
      } catch (e) {
        res.writeHead(400);
        res.end(JSON.stringify({ ok: false, error: { code: "BAD_JSON", message: String(e) } }));
        return;
      }

      var cmdName = payload && payload.command ? String(payload.command) : "unknown";
      addLog("-> " + cmdName);

      // Encode payload as JSON string literal safely for ES3 evalScript
      var serialized = JSON.stringify(JSON.stringify(payload));
      var jsxCall = "AEMCP.dispatch(" + serialized + ")";

      ensureHostLoaded()
        .then(function () { return evalScriptAsync(jsxCall); })
        .then(function (rawResult) {
          if (!rawResult || rawResult === "EvalScript error.") {
            addLog("<- ERR " + cmdName + ": " + rawResult);
            res.writeHead(500);
            res.end(JSON.stringify({
              ok: false,
              error: { code: "EVALSCRIPT_ERROR", message: rawResult || "Empty EvalScript response" }
            }));
            return;
          }
          addLog("<- OK " + cmdName);
          res.writeHead(200);
          res.end(rawResult);
        })
        .catch(function (err) {
          addLog("<- EXC " + cmdName + ": " + err.message);
          res.writeHead(500);
          res.end(JSON.stringify({
            ok: false,
            error: { code: "BRIDGE_EXCEPTION", message: err.message }
          }));
        });
    });
  });

  server.on("error", function (err) {
    if ((err.code === "EACCES" || err.code === "EADDRINUSE") && portIdx + 1 < CANDIDATE_PORTS.length) {
      addLog("Port " + PORT + " unavailable (" + err.code + "), trying next port...");
      portIdx += 1;
      PORT = CANDIDATE_PORTS[portIdx];
      server.listen(PORT, HOST);
      return;
    }
    setStatus("Error: " + err.code, true);
    addLog("Server error: " + err.message);
  });

  server.listen(PORT, HOST, function () {
    var addr = server.address();
    if (addr && typeof addr === "object" && addr.port) {
      PORT = addr.port;
    }
    if (endpointEl) endpointEl.textContent = "http://" + HOST + ":" + PORT;
    writeSessionFile();
    setStatus("Listening", false);
    addLog("Bridge listening on http://" + HOST + ":" + PORT);
    ensureHostLoaded().then(function (r) {
      addLog("Host JSX status: " + r);
    }).catch(function (e) {
      addLog("Host load error: " + e.message);
    });
  });
})();
