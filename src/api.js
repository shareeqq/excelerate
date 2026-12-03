/* ============================================================
   Excelerate — REST API client
   Talks to the Excelerate backend (Hono). Every call returns the
   unwrapped `data` from `{ ok: true, data: ... }`, or throws an
   Error carrying the server's message.

   Base URL resolution, in order:
     1. window.EXCELERATE_API_BASE
     2. ?api=... query parameter
     3. localStorage "excelerate.api.base"
     4. http://127.0.0.1:8787 on localhost / file://
     5. same origin (empty string) everywhere else

   Set the global before this file loads (see index.html) to point a
   deployment at a hosted API.
   ============================================================ */

(function () {
  "use strict";

  var TOKEN_KEY = "excelerate.api.token";
  var BASE_KEY = "excelerate.api.base";
  var SIGNED_OUT_KEY = "excelerate.api.signedOut";
  var DEFAULT_TIMEOUT = 6000;

  function normaliseBase(value) {
    if (!value) return "";
    return String(value).replace(/\/+$/, "");
  }

  function queryBase() {
    try {
      return new URLSearchParams(window.location.search).get("api") || "";
    } catch (error) {
      return "";
    }
  }

  function base() {
    if (typeof window.EXCELERATE_API_BASE === "string" && window.EXCELERATE_API_BASE) {
      return normaliseBase(window.EXCELERATE_API_BASE);
    }
    try {
      var saved = localStorage.getItem(BASE_KEY);
      if (saved) return normaliseBase(saved);
    } catch (error) {
      /* storage may be unavailable */
    }
    var fromQuery = queryBase();
    if (fromQuery) return normaliseBase(fromQuery);
    var host = window.location.hostname;
    if (window.location.protocol === "file:") return "http://127.0.0.1:8787";
    if (!host || host === "localhost" || host === "127.0.0.1" || host === "[::1]") {
      return "http://127.0.0.1:8787";
    }
    return "";
  }

  function token() {
    try {
      return localStorage.getItem(TOKEN_KEY) || "";
    } catch (error) {
      return "";
    }
  }

  function setToken(value) {
    try {
      if (value) localStorage.setItem(TOKEN_KEY, value);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (error) {
      /* storage may be unavailable */
    }
  }

  function setBase(value) {
    try {
      if (value) localStorage.setItem(BASE_KEY, normaliseBase(value));
      else localStorage.removeItem(BASE_KEY);
    } catch (error) {
      /* storage may be unavailable */
    }
  }

  function signedOut() {
    try {
      return localStorage.getItem(SIGNED_OUT_KEY) === "1";
    } catch (error) {
      return false;
    }
  }

  function setSignedOut(value) {
    try {
      if (value) localStorage.setItem(SIGNED_OUT_KEY, "1");
      else localStorage.removeItem(SIGNED_OUT_KEY);
    } catch (error) {
      /* storage may be unavailable */
    }
  }

  async function request(path, options) {
    options = options || {};
    var url = (options.base !== undefined ? normaliseBase(options.base) : base()) + path;
    var headers = Object.assign({ Accept: "application/json" }, options.headers || {});
    var body = options.body;

    if (body !== undefined && body !== null && !(typeof FormData !== "undefined" && body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(body);
    }

    var auth = token();
    if (auth) headers.Authorization = "Bearer " + auth;

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = null;
    if (controller) {
      timer = setTimeout(function () {
        controller.abort();
      }, options.timeout || DEFAULT_TIMEOUT);
    }

    var response;
    try {
      response = await fetch(url, {
        method: options.method || "GET",
        headers: headers,
        body: body,
        credentials: "omit",
        signal: controller ? controller.signal : undefined
      });
    } catch (error) {
      var offline = new Error(
        "Could not reach the Excelerate API at " + base() + ". Start the backend with `npm run dev`."
      );
      offline.offline = true;
      throw offline;
    } finally {
      if (timer) clearTimeout(timer);
    }

    var payload = null;
    try {
      payload = await response.json();
    } catch (error) {
      payload = null;
    }

    if (!response.ok || !payload || payload.ok !== true) {
      var message = payload && payload.error ? payload.error : "Request failed (" + response.status + ")";
      var failure = new Error(message);
      failure.status = response.status;
      failure.details = payload && payload.details;
      throw failure;
    }

    return payload.data;
  }

  async function login(email, password, baseOverride) {
    var data = await request("/api/auth/login", {
      method: "POST",
      body: { email: email, password: password },
      base: baseOverride
    });
    setToken(data.token);
    setSignedOut(false);
    return data;
  }

  async function register(payload, baseOverride) {
    var data = await request("/api/auth/register", {
      method: "POST",
      body: payload,
      base: baseOverride
    });
    setToken(data.token);
    setSignedOut(false);
    return data;
  }

  function logout() {
    setToken("");
    setSignedOut(true);
  }

  window.ExcelerateAPI = {
    base: base,
    setBase: setBase,
    token: token,
    setToken: setToken,
    signedOut: signedOut,
    setSignedOut: setSignedOut,
    request: request,
    get: function (path, options) {
      return request(path, Object.assign({ method: "GET" }, options || {}));
    },
    post: function (path, body, options) {
      return request(path, Object.assign({ method: "POST", body: body }, options || {}));
    },
    patch: function (path, body, options) {
      return request(path, Object.assign({ method: "PATCH", body: body }, options || {}));
    },
    delete: function (path, options) {
      return request(path, Object.assign({ method: "DELETE" }, options || {}));
    },
    bootstrap: function () {
      return request("/api/bootstrap");
    },
    health: function () {
      return request("/api/health", { timeout: 2500 });
    },
    login: login,
    register: register,
    logout: logout
  };
})();
