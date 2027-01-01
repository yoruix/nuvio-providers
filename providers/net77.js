"use strict";
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
var TMDB_API_KEY = "439c478a771f35c05022f9feabcca01c";
var PROVIDER_ID = "net77";
var PROVIDER_NAME = "Net77";
var PLUGIN_MANIFEST = { "packageName": "com.net77.skystream", "name": "Net77", "version": 10, "baseUrl": "https://net90.cc", "masterLink": true, "domains": [{ "name": "net90.cc (primary)", "url": "https://net90.cc" }, { "name": "net89.cc (app mirror)", "url": "https://net89.cc" }], "description": "Net77 (net77.cc, the original NetMirror) - Netflix, Prime Video and JioHotstar catalogs: Hollywood, Bollywood, Hindi dubbed, K-Drama, anime and more. 1080p / 720p / 480p HLS in every audio language the title has (Hindi, English, Tamil, Telugu, Korean, Japanese...) with English subtitles.", "authors": ["TJ-Plugins"], "languages": ["en", "hi"], "categories": ["Movie", "TvSeries", "Anime"] };
function MultimediaItem(o) {
  Object.assign(this, o || {});
}
function Episode(o) {
  Object.assign(this, o || {});
}
function StreamResult(o) {
  Object.assign(this, o || {});
}
function Actor(o) {
  Object.assign(this, o || {});
}
function Trailer(o) {
  Object.assign(this, o || {});
}
function Subtitle(o) {
  Object.assign(this, o || {});
}
var _B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
function _polyfillAtob(input) {
  var str = String(input || "").replace(/=+$/, "");
  var output = "";
  for (var bc = 0, bs = 0, buffer, i = 0; buffer = str.charAt(i++); ~buffer && (bs = bc % 4 ? bs * 64 + buffer : buffer, bc++ % 4) ? output += String.fromCharCode(255 & bs >> (-2 * bc & 6)) : 0) {
    buffer = _B64.indexOf(buffer);
  }
  return output;
}
function _polyfillBtoa(input) {
  var str = String(input || "");
  var output = "";
  for (var block = 0, charCode, i = 0, map = _B64; str.charAt(i | 0) || (map = "=", i % 1); output += map.charAt(63 & block >> 8 - i % 1 * 8)) {
    charCode = str.charCodeAt(i += 3 / 4);
    block = block << 8 | charCode;
  }
  return output;
}
var _prefStore = /* @__PURE__ */ Object.create(null);
function _getPreference(key) {
  return Promise.resolve(_prefStore[String(key)] || "");
}
function _setPreference(key, val) {
  _prefStore[String(key)] = String(val == null ? "" : val);
  return Promise.resolve(true);
}
function _normalizeHeaders(h) {
  var out = {};
  if (!h || typeof h !== "object")
    return out;
  var keys = Object.keys(h);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (h[k] !== void 0 && h[k] !== null)
      out[k] = String(h[k]);
  }
  return out;
}
function _extractResponseHeaders(res) {
  var out = {};
  try {
    if (res && res.headers) {
      if (typeof res.headers.getSetCookie === "function") {
        var sc = res.headers.getSetCookie();
        if (sc && sc.length)
          out["set-cookie"] = sc.join("; ");
      }
      if (typeof res.headers.forEach === "function") {
        res.headers.forEach(function(v, k) {
          var lk = String(k).toLowerCase();
          if (lk === "set-cookie" && out["set-cookie"])
            return;
          out[lk] = v;
        });
      }
      if (typeof res.headers.get === "function") {
        if (!out["set-cookie"]) {
          var rawSc = res.headers.get("set-cookie");
          if (rawSc)
            out["set-cookie"] = rawSc;
        }
        if (!out["location"]) {
          var loc = res.headers.get("location");
          if (loc)
            out["location"] = loc;
        }
      }
      if (out["set-cookie"])
        out["Set-Cookie"] = out["set-cookie"];
      if (out["location"])
        out["Location"] = out["location"];
    }
  } catch (e) {
  }
  return out;
}
function _skystreamFetch(method, url, headers, body) {
  return __async(this, null, function* () {
    var urlStr = String(url);
    var isVerify = /\/verify\d*\.php/i.test(urlStr);
    var opts = {
      method,
      headers: _normalizeHeaders(headers),
      redirect: isVerify ? "manual" : "follow"
    };
    if (method === "POST" && body !== void 0 && body !== null) {
      if (typeof body === "string") {
        opts.body = body;
      } else if (typeof body === "object") {
        var hasCT = Object.keys(opts.headers).some(function(k) {
          return k.toLowerCase() === "content-type";
        });
        if (!hasCT)
          opts.headers["Content-Type"] = "application/x-www-form-urlencoded";
        if ((opts.headers["Content-Type"] || opts.headers["content-type"] || "").indexOf("json") >= 0) {
          opts.body = JSON.stringify(body);
        } else {
          opts.body = Object.keys(body).map(function(k) {
            return encodeURIComponent(k) + "=" + encodeURIComponent(body[k] == null ? "" : String(body[k]));
          }).join("&");
        }
      }
    }
    try {
      var res = yield fetch(urlStr, opts);
      var text = "";
      try {
        text = yield res.text();
      } catch (e) {
        text = "";
      }
      var respHeaders = _extractResponseHeaders(res);
      return {
        code: res.status,
        status: res.status,
        statusCode: res.status,
        ok: res.ok,
        finalUrl: res.url || urlStr,
        url: res.url || urlStr,
        headers: respHeaders,
        body: text,
        data: text
      };
    } catch (err) {
      return {
        code: 0,
        status: 0,
        statusCode: 0,
        ok: false,
        finalUrl: urlStr,
        url: urlStr,
        headers: {},
        body: "",
        data: "",
        error: String(err && err.message || err)
      };
    }
  });
}
function _http_get(url, headers) {
  return _skystreamFetch("GET", url, headers);
}
function _http_post(url, headers, body) {
  return _skystreamFetch("POST", url, headers, body);
}
var _pluginApi = null;
function _loadSkystreamPlugin() {
  if (_pluginApi)
    return _pluginApi;
  var sandbox = {
    getHome: null,
    search: null,
    load: null,
    loadStreams: null,
    manifest: PLUGIN_MANIFEST,
    http_get: _http_get,
    http_post: _http_post,
    getPreference: _getPreference,
    setPreference: _setPreference,
    MultimediaItem,
    Episode,
    StreamResult,
    Actor,
    Trailer,
    Subtitle
  };
  var _atob = typeof atob === "function" ? atob : _polyfillAtob;
  var _btoa = typeof btoa === "function" ? btoa : _polyfillBtoa;
  (function(globalThis, manifest, http_get, http_post, getPreference, setPreference, atob2, btoa2, MultimediaItem2, Episode2, StreamResult2, Actor2, Trailer2, Subtitle2) {
    var PluginModule = (() => {
      (function(We, Fe) {
        "use strict";
        var ze = [], E = { url: "", key: "tj-relay-2026-skystream", config: "https://raw.githubusercontent.com/Skywave22/TJ-Plugins/main/relay.json" }, y = { get: We, post: Fe, groups: [[], ["https://api.themoviedb.org", "https://api.tmdb.org"]], active: {}, relayed: {}, relays: null, ready: null, fails: [] }, K = 6 * 3600 * 1e3;
        function _(e) {
          var t = String(e || "").match(/^https?:\/\/([^\/?#:]+)/i);
          return t ? t[1].toLowerCase() : "";
        }
        function N(e) {
          return String(e || "").toLowerCase().replace(/^www\./, "");
        }
        function W(e, t) {
          return t + String(e).replace(/^https?:\/\/[^\/?#]+/i, "");
        }
        (function() {
          var e = [], t = {};
          try {
            manifest && manifest.baseUrl && e.push(manifest.baseUrl);
          } catch (e2) {
          }
          try {
            (manifest && manifest.domains || []).forEach(function(n) {
              e.push(n && n.url ? n.url : n);
            });
          } catch (e2) {
          }
          e = e.concat(ze), e.forEach(function(n) {
            var r = String(n || "").match(/^(https?:\/\/[^\/?#]+)/i);
            !r || t[N(_(r[1]))] || (t[N(_(r[1]))] = 1, y.groups[0].push(r[1].replace(/^http:/i, "https:")));
          });
        })();
        function q(e) {
          if (e = N(e), !e)
            return -1;
          for (var t = 0; t < y.groups.length; t++)
            if (y.groups[t].some(function(n) {
              return N(_(n)) === e;
            }))
              return t;
          return -1;
        }
        function Ye(e) {
          return q(e) >= 0;
        }
        var Qe = /(has been|is|was) (blocked|restricted|disabled)|access (to this [a-z ]{0,20})?(is|has been) (denied|restricted|blocked)|blocked (as per|by order|under|by court|by the)|not available in your (country|region)|website (is )?blocked|prohibited for viewership|content that is prohibited/i, ge = /court|order|government|ministry|authority|department|telecom|regulat|commission|law|legal|isp\b|internet service provider|operator|prohibited/i, Ze = /internetpositif|trustpositif|blockpage|block\.|blocked\.|warning\.or\.kr|lawfulblock|zapret|rkn\.gov|eais\.|safebrowse|surfsafe|netalerts/i, et = /<title>[^<]{0,80}(blocked|prohibited|restricted|access denied|surf safely|not allowed|site unavailable in your)[^<]{0,80}<\/title>/i, tt = /cf-error-details|Attention Required! \| Cloudflare|<title>Just a moment|cf-chl-|challenge-platform|Sorry, you have been blocked|error code: 10(0[0-9]|1[0-9]|20)\b/i;
        function ne(e, t) {
          if (!e)
            return "no response";
          var n = Number(e.status || e.statusCode || e.code || 0);
          if (n === 0) {
            var r = String(e.error || "");
            return /cancel/i.test(r) ? "" : r || "connection failed";
          }
          if (n === 451)
            return "HTTP 451";
          var o = String(e.body || "");
          if ((n === 403 || n === 503 || n === 429 || n >= 520) && tt.test(o.slice(0, 3e4)))
            return "Cloudflare block (" + n + ")";
          var i = String(e.finalUrl || "");
          return i && _(i) !== _(t) && Ze.test(_(i)) || o.length < 4e4 && !/cloudflare/i.test(o) && (Qe.test(o) && ge.test(o) || et.test(o) && ge.test(o)) ? "ISP block page" : "";
        }
        function nt(e) {
          return e = String(e || ""), /cloudflare/i.test(e) ? "the site's Cloudflare protection blocks your network or country" : /host lookup|ENOTFOUND|getaddrinfo|No address|EAI_|name resolution/i.test(e) ? "host could not be resolved by the app runtime (DNS failure; domain status unconfirmed)" : /refused|ECONNREFUSED/i.test(e) ? "connection refused" : /timed? ?out|timeout|ETIMEDOUT/i.test(e) ? "timed out" : /reset|ECONNRESET|closed|terminated|EOF|handshake|TLS|SSL|certificate|EPIPE|aborted/i.test(e) ? "connection cut" : /451|block page/i.test(e) ? e : "connection failed";
        }
        function re(e, t) {
          y.fails.push({ host: e, why: nt(t), t: Date.now() }), y.fails.length > 60 && y.fails.shift();
        }
        function ye(e) {
          e = N(e), y.fails = y.fails.filter(function(t) {
            return N(t.host) !== e;
          });
        }
        function ve(e, t) {
          return new Promise(function(n) {
            var r = setTimeout(function() {
              n(null);
            }, t);
            Promise.resolve(e).then(function(o) {
              clearTimeout(r), n(o);
            }, function() {
              clearTimeout(r), n(null);
            });
          });
        }
        function rt() {
          return y.ready || (y.ready = function() {
            return __async(this, null, function* () {
              if (typeof getPreference == "function")
                try {
                  var e = yield ve(getPreference("tj_net_mirror"), 1500), t = e ? JSON.parse(String(e)) : null;
                  t && t.base === y.groups[0][0] && Object.keys(t.active || {}).forEach(function(n) {
                    var r = t.active[n];
                    q(_(r)) === +n && (y.active[n] = r);
                  }), t && t.relayed && Object.keys(t.relayed).forEach(function(n) {
                    Date.now() - Number(t.relayed[n]) < K && (y.relayed[n] = Number(t.relayed[n]));
                  });
                } catch (e2) {
                }
            });
          }()), y.ready;
        }
        function ie() {
          try {
            typeof setPreference == "function" && setPreference("tj_net_mirror", JSON.stringify({ base: y.groups[0][0], active: y.active, relayed: y.relayed }));
          } catch (e) {
          }
        }
        function it(e, t) {
          y.active[e] = t, ie();
        }
        function Se(e, t) {
          if (!e || typeof e != "object")
            return e;
          var n = {}, r = q(_(t));
          return Object.keys(e).forEach(function(o) {
            var i = e[o];
            /^(referer|origin)$/i.test(o) && typeof i == "string" && r >= 0 && q(_(i)) === r && (i = W(i, t)), n[o] = i;
          }), n;
        }
        function ot(e) {
          return !!e && typeof e == "object" && Object.keys(e).some(function(t) {
            return /^range$/i.test(t);
          });
        }
        function F(e, t, n, r) {
          return __async(this, null, function* () {
            try {
              var o = e === "POST" ? yield y.post(t, n, r) : yield y.get(t, n);
              return { r: o, err: null };
            } catch (i) {
              return { r: { status: 0, statusCode: 0, body: "", error: String(i && i.message || i) }, err: i };
            }
          });
        }
        function st() {
          return y.relays || (y.relays = function() {
            return __async(this, null, function* () {
              var e = [], t = E && E.key || "";
              E && E.url && e.push(E.url);
              var n = null;
              try {
                if (typeof getPreference == "function") {
                  var r = yield ve(getPreference("tj_net_relays"), 1500), o = r ? JSON.parse(String(r)) : null;
                  o && Date.now() - Number(o.t) < K && (n = o.cfg);
                }
              } catch (e2) {
              }
              if (!n && E && E.config) {
                var i = yield F("GET", E.config + (E.config.indexOf("?") < 0 ? "?" : "&") + "t=" + Math.floor(Date.now() / 36e5), { "Cache-Control": "no-cache" }, null);
                try {
                  n = JSON.parse(String(i.r && i.r.body || ""));
                } catch (e2) {
                  n = null;
                }
                if (n) {
                  var s = n.relays && n.relays.length ? Date.now() : Date.now() - K + 18e5;
                  try {
                    typeof setPreference == "function" && setPreference("tj_net_relays", JSON.stringify({ t: s, cfg: n }));
                  } catch (e2) {
                  }
                }
              }
              return n && n.relays && n.relays.length && (n.relays.forEach(function(a) {
                /^https?:\/\//i.test(a) && e.indexOf(a) < 0 && e.push(String(a).replace(/\/+$/, ""));
              }), n.key && (t = String(n.key))), { list: e, key: t };
            });
          }()), y.relays;
        }
        function _e(e) {
          return e = N(e), /\.workers\.dev$/.test(e) || !!E && !!E.url && e === N(_(E.url));
        }
        function at(e, t, n, r) {
          return __async(this, null, function* () {
            var o = yield st();
            if (!o.list.length)
              return null;
            for (var i = JSON.stringify({ url: t, method: e, headers: n && typeof n == "object" ? n : {}, body: r == null ? null : typeof r == "string" ? r : JSON.stringify(r) }), s = 0; s < o.list.length && s < 3; s++) {
              var a = yield F("POST", o.list[s], { "Content-Type": "application/json", "x-tj-key": o.key }, i), c = a.r, p = Number(c && (c.status || c.statusCode) || 0);
              if (p === 200) {
                var f = null;
                try {
                  f = JSON.parse(String(c.body || ""));
                } catch (e2) {
                }
                if (!(!f || typeof f != "object")) {
                  var d = Number(f.status || 0);
                  return { code: d, statusCode: d, status: d, body: String(f.body || ""), headers: f.headers || {}, finalUrl: f.finalUrl || t, error: f.error, relayed: true };
                }
              }
            }
            return null;
          });
        }
        function we(e, t, n, r) {
          return __async(this, null, function* () {
            var o = yield at(e, t, n, r);
            if (!o)
              return null;
            var i = ne(o, t);
            if (i)
              return re(_(t), i + " (relay)"), null;
            var s = N(_(t));
            return y.relayed[s] = Date.now(), ye(s), ie(), o;
          });
        }
        function be(e, t, n, r) {
          return __async(this, null, function* () {
            yield rt();
            var o = _(t), i = q(o), s = i >= 0, a = !!E && !!(E.url || E.config) && !ot(n) && !_e(o) && !/raw\.githubusercontent\.com$/.test(o), c = t, p = n, f = s ? y.active[i] : "";
            f && N(_(f)) !== N(o) && (c = W(t, f), p = Se(n, f));
            var d = N(_(c));
            if (a && y.relayed[d] && Date.now() - y.relayed[d] < K) {
              var h = yield we(e, c, p, r);
              if (h)
                return h;
            }
            var m = yield F(e, c, p, r), l = ne(m.r, c);
            if (!l)
              return y.relayed[d] && (delete y.relayed[d], ie()), m.r;
            if (re(_(c), l), s) {
              var g = N(_(c)), u = y.groups[i].filter(function(A) {
                return N(_(A)) !== g;
              }).slice(0, 5);
              if (u.length) {
                var S = yield new Promise(function(A) {
                  var P = u.length;
                  u.forEach(function(R) {
                    F(e, W(t, R), Se(n, R), r).then(function(ee) {
                      var te = ne(ee.r, W(t, R));
                      te ? (re(_(R), te), --P === 0 && A(null)) : A({ o: R, r: ee.r });
                    });
                  });
                });
                if (S)
                  return it(i, S.o), ye(g), S.r;
              }
            }
            if (a) {
              var O = yield we(e, c, p, r);
              if (O)
                return O;
            }
            if (m.err)
              throw m.err;
            return m.r;
          });
        }
        var x = function(e, t, n) {
          return be("GET", e, t, null).then(function(r) {
            return typeof n == "function" && n(r), r;
          });
        }, Ee = function(e, t, n, r) {
          return be("POST", e, t, n).then(function(o) {
            return typeof r == "function" && r(o), o;
          });
        };
        function oe(e) {
          return /DNS blocked|host does not resolve|host could not be resolved|DNS failure|name resolution/i.test(String(e || ""));
        }
        function ke(e) {
          return e !== "timed out" && e !== "connection failed" && !oe(e) && !/verify you are human|refuses every app client/i.test(String(e || ""));
        }
        function ct(e, t, n) {
          if (!t || t.success !== false || t.errorCode === "NEEDS_UPDATE" || t.errorCode === "CHECK_FAILED")
            return t;
          var r = y.fails.filter(function(h) {
            return h.t >= n && !_e(h.host);
          });
          if (!r.length)
            return t;
          var o = " Fix: phone Settings \u2192 Private DNS \u2192 dns.google (Android), or SkyStream Settings \u2192 Accounts, Network & Downloads \u2192 DNS over HTTPS \u2192 On" + (y.groups[0].length > 1 ? ", or pick another domain in this plugin's settings" : "") + ". If it still fails, try a VPN, which bypasses network-level blocking.";
          function i(h) {
            var m = [];
            return h.forEach(function(l) {
              m.indexOf(l.host) < 0 && m.push(l.host);
            }), m.slice(0, 3).join(", ");
          }
          var s = r.filter(function(h) {
            return Ye(h.host);
          }), a = s.filter(function(h) {
            return oe(h.why);
          }), c = s.filter(function(h) {
            return ke(h.why);
          });
          if (a.length && !c.length && e !== "loadStreams")
            return { success: false, errorCode: "SITE_UNREACHABLE", message: i(a) + " could not be resolved by the app runtime (" + a[a.length - 1].why + "). This may be temporary DNS trouble or an inactive domain; it does not establish a VPN or country block. Try a verified current mirror or another provider." };
          if (c.length)
            return { success: false, errorCode: "SITE_BLOCKED", message: i(c) + " is blocked on your network (" + c[c.length - 1].why + ") - a VPN would bypass a network-level block." + o };
          if (s.length && e !== "loadStreams") {
            var p = s[s.length - 1].why;
            return /verify you are human|refuses every app client/i.test(String(p || "")) ? { success: false, errorCode: "SITE_UNREACHABLE", message: i(s) + " is not responding (" + p + "). The site is behind a browser check no app client can pass - a VPN or DNS change will not help. Try again in a few minutes or use another provider." } : { success: false, errorCode: "SITE_UNREACHABLE", message: i(s) + " is not responding (" + p + "). The site may be down or overloaded - try again in a few minutes. If it only fails on this network, a network-level block is possible." + o };
          }
          if (e === "loadStreams") {
            var f = r.filter(function(h) {
              return ke(h.why);
            }), d = r.filter(function(h) {
              return oe(h.why);
            });
            if (d.length && !f.length)
              return { success: false, errorCode: "HOSTS_UNAVAILABLE", message: "One or more video hosts (" + i(d) + ") could not be resolved by the app runtime. This may be temporary DNS trouble or an inactive domain; it does not establish a VPN or country block. Retry later or use another provider." };
            if (f.length)
              return { success: false, errorCode: "HOSTS_BLOCKED", message: "The video servers for this title (" + i(f) + ") are blocked on your network (" + f[f.length - 1].why + ") - a VPN would bypass a network-level block." + o };
          }
          return t;
        }
        function ut() {
          ["getHome", "search", "load", "loadStreams"].forEach(function(e) {
            var t = globalThis[e];
            if (!(typeof t != "function" || t.__ng)) {
              var n = function() {
                var r = Array.prototype.slice.call(arguments), o = r.length - 1, i = Date.now();
                if (o >= 0 && typeof r[o] == "function") {
                  var s = r[o];
                  r[o] = function(a) {
                    var c = a;
                    try {
                      c = ct(e, a, i);
                    } catch (e2) {
                    }
                    return s(c);
                  };
                }
                return t.apply(this, r);
              };
              n.__ng = true, globalThis[e] = n;
            }
          });
        }
        let lt = typeof manifest < "u" && manifest && manifest.baseUrl ? String(manifest.baseUrl).replace(/\/+$/, "") : "https://net90.cc", v = "https://net90.cc", I = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36", ft = "Mozilla/5.0 (Linux; Android 13; Pixel 5 Build/TQ3A.230901.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/144.0.7559.132 Safari/537.36 /OS.Gatu v3.0", H = v + "/", pt = typeof manifest < "u" && !!(manifest && manifest.masterLink), Oe = "220884";
        function j(e) {
          try {
            return new MultimediaItem2(e);
          } catch (e2) {
            return e;
          }
        }
        function Ne(e) {
          try {
            return new Episode2(e);
          } catch (e2) {
            return e;
          }
        }
        function se(e) {
          try {
            return new StreamResult2(e);
          } catch (e2) {
            return e;
          }
        }
        function dt(e) {
          try {
            return new Actor2(e);
          } catch (e2) {
            return e;
          }
        }
        function b(e, t) {
          return typeof setTimeout != "function" ? e : new Promise(function(n, r) {
            let o = setTimeout(function() {
              r(new Error("timeout"));
            }, t);
            e.then(function(i) {
              clearTimeout(o), n(i);
            }, function(i) {
              clearTimeout(o), r(i);
            });
          });
        }
        function C() {
          return Math.floor(Date.now() / 1e3);
        }
        function w(e) {
          return String(e != null ? e : "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
        }
        function k(e) {
          let t = parseInt(e, 10);
          return isNaN(t) ? null : t;
        }
        function U(e) {
          try {
            return JSON.parse(String(e || ""));
          } catch (e2) {
            return null;
          }
        }
        function ht() {
          return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(e) {
            let t = Math.random() * 16 | 0;
            return (e === "x" ? t : t & 3 | 8).toString(16);
          });
        }
        let T = { nf: { name: "Netflix", tag: "Netflix", search: "/search.php", post: "/post.php", episodes: "/episodes.php", playlist: "/playlist.php", poster: function(e) {
          return "https://imgcdn.kim/poster/v/" + e + ".jpg";
        }, banner: function(e) {
          return "https://imgcdn.kim/poster/h/" + e + ".jpg";
        }, still: function(e) {
          return "https://imgcdn.kim/epimg/150/" + e + ".jpg";
        } }, pv: { name: "Prime Video", tag: "Prime", search: "/mobile/pv/search.php", post: "/mobile/pv/post.php", episodes: "/mobile/pv/episodes.php", playlist: "/mobile/pv/playlist.php", poster: function(e) {
          return "https://imgcdn.kim/pv/341/" + e + ".jpg";
        }, bigPoster: function(e) {
          return "https://imgcdn.kim/pv/v/" + e + ".jpg";
        }, banner: function(e) {
          return "https://imgcdn.kim/pv/1920/" + e + ".jpg";
        }, still: function(e) {
          return "https://imgcdn.kim/pvepimg/150/" + e + ".jpg";
        } }, hs: { name: "JioHotstar", tag: "Hotstar", search: "/mobile/hs/search.php", post: "/mobile/hs/post.php", episodes: "/mobile/hs/episodes.php", playlist: "/mobile/hs/playlist.php", poster: function(e) {
          return "https://imgcdn.kim/hs/v/" + e + ".jpg";
        }, banner: function(e) {
          return "https://imgcdn.kim/hs/h/" + e + ".jpg";
        }, still: function(e) {
          return "https://imgcdn.kim/hsepimg/150/" + e + ".jpg";
        } } }, D = ["nf", "pv", "hs"];
        function G(e) {
          let t = U(e);
          return t && t.id && T[t.o] ? t : null;
        }
        function J(e, t, n) {
          return JSON.stringify({ o: e, id: String(t), t: n || "" });
        }
        let B = null;
        function mt(e, t) {
          return "t_hash_t=" + e + "; ott=" + (t || "nf") + "; hd=on";
        }
        function gt(e) {
          if (!e)
            return "";
          let t = e["set-cookie"] || e["Set-Cookie"] || "";
          Array.isArray(t) && (t = t.join("; "));
          let n = String(t).match(/t_hash_t=([^;,\s]+)/i);
          return n ? n[1] : "";
        }
        let V = null;
        function yt() {
          return V || (V = vt().then(function(e) {
            return V = null, e;
          }, function(e) {
            throw V = null, e;
          }), V);
        }
        function vt() {
          return __async(this, null, function* () {
            for (let e = 0; e < 3; e++)
              try {
                let t = yield b(Promise.resolve(Ee(v + "/verify.php", { "User-Agent": I, Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Content-Type": "application/x-www-form-urlencoded", Origin: v, Referer: v + "/verify2" }, "g-recaptcha-response=" + encodeURIComponent(ht()))), 15e3), n = Number(t && (t.status || t.statusCode) || 0), r = t && t.headers ? String(t.headers.location || t.headers.Location || "") : "";
                if (n >= 300 && n < 400 && /^https:\/\/net\d+\.cc\//i.test(r)) {
                  let i = r.match(/^(https:\/\/net\d+\.cc)/i);
                  if (i && i[1] !== v) {
                    v = i[1], H = v + "/";
                    continue;
                  }
                }
                let o = gt(t && t.headers);
                if (o && (o.indexOf("%3A%3A") > 0 || o.indexOf("::") > 0))
                  return B = { h: o, t: Date.now() }, B;
              } catch (e2) {
              }
            throw new Error("Could not open a NetMirror session (" + v.replace(/^https?:\/\//, "") + "/verify.php gave no cookie). The site may be down - try again in a minute.");
          });
        }
        let z = "Mozilla/5.0 (Linux; Android 13; Pixel 5 Build/TQ3A.230901.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/149.0.7827.91 Safari/537.36 /OS.Gatu v3.0", Re = "app.netmirror.netmirrornew", Te = 4 * 6e4, M = null, $ = null;
        function St(e) {
          return new Promise(function(t) {
            setTimeout(t, e);
          });
        }
        function Pe(e, t) {
          if (!e)
            return "";
          let n = e["set-cookie"] || e["Set-Cookie"] || "";
          Array.isArray(n) && (n = n.join("; "));
          let r = String(n).match(new RegExp(t + "=([^;,\\s]+)", "i"));
          return r ? r[1] : "";
        }
        function _t() {
          return __async(this, null, function* () {
            if (M && Date.now() - M.t < Te)
              return M;
            try {
              if (typeof getPreference == "function") {
                let e = U(yield b(Promise.resolve(getPreference("net77_vsess")), 1500));
                if (e && e.h && Date.now() - e.t < Te)
                  return M = e, e;
              }
            } catch (e) {
            }
            return null;
          });
        }
        function ae() {
          M = null;
          try {
            typeof setPreference == "function" && setPreference("net77_vsess", "");
          } catch (e) {
          }
        }
        function wt() {
          return __async(this, null, function* () {
            let e = { "User-Agent": z, "X-Requested-With": Re }, t = yield b(Promise.resolve(x(v + "/mobile/home?app=1", e)), 15e3), n = String(t && t.body || ""), r = n.match(/data-addhash\s*=\s*["']([^"']+)["']/i);
            if (!r)
              throw new Error("NetMirror's app page gave no check code");
            let o = r[1], i = Pe(t.headers, "addhash"), s = (n.match(/Vsite2\s*=\s*["']([a-z0-9-]+)["']/i) || [])[1] || "userver", a = (n.match(/Qury\s*=\s*["']([A-Za-z0-9_]+)["']/i) || [])[1] || "ffr455", c = v.replace(/^https?:\/\//, "");
            try {
              yield b(Promise.resolve(x("https://" + s + "." + c + "/?" + a + "=" + encodeURIComponent(o) + "&a=y&t=" + Math.random(), e)), 12e3);
            } catch (e2) {
            }
            let p = { "User-Agent": z, "X-Requested-With": "XMLHttpRequest", "Content-Type": "application/x-www-form-urlencoded", Origin: v, Referer: v + "/mobile/home?app=1", Cookie: i ? "addhash=" + i : "" }, f = Date.now();
            for (; Date.now() - f < 75e3; ) {
              yield St(5e3);
              let d = null;
              try {
                d = yield b(Promise.resolve(Ee(v + "/mobile/verify2.php", p, "verify=" + encodeURIComponent(o))), 12e3);
              } catch (e2) {
                continue;
              }
              let h = U(d && d.body);
              if (h && h.statusup === "All Done") {
                let m = Pe(d.headers, "t_hash_t");
                if (!m)
                  throw new Error("NetMirror's check finished without a session");
                M = { h: m, t: Date.now() };
                try {
                  typeof setPreference == "function" && setPreference("net77_vsess", JSON.stringify(M));
                } catch (e2) {
                }
                return M;
              }
            }
            throw new Error("NetMirror's app check did not finish in time");
          });
        }
        function Ae() {
          return __async(this, null, function* () {
            let e = yield _t();
            return e || ($ || ($ = wt().then(function(t) {
              return $ = null, t;
            }, function(t) {
              throw $ = null, t;
            })), $);
          });
        }
        function xe(e) {
          return __async(this, null, function* () {
            return B && Date.now() - B.t < (e || 36e5) ? B : yt();
          });
        }
        function ce(e, t, n, r) {
          return __async(this, null, function* () {
            let o = yield xe(), i = { "User-Agent": r ? ft : I, "X-Requested-With": "XMLHttpRequest", Accept: r ? "text/html,application/xhtml+xml,*/*;q=0.8" : "application/json, text/javascript, */*; q=0.01", Referer: v + (r ? "/mobile/home?app=1" : "/home"), Cookie: mt(o.h, t) }, s = yield b(Promise.resolve(x(v + e, i)), n || 2e4);
            return s && s.body ? String(s.body) : "";
          });
        }
        function X(e, t, n) {
          return __async(this, null, function* () {
            let r = U(yield ce(e, t, n));
            return r && r.status === "n" && /invalid user/i.test(r.error || "") && (B = null, r = U(yield ce(e, t, n))), r;
          });
        }
        function bt(e, t, n) {
          let r = [], o = String(e || "").split(/<h2 class="tray-title">/);
          for (let i = 1; i < o.length; i++) {
            let s = w(o[i].split("</h2>")[0].replace(/<[^>]+>/g, "")), a = [], c = {}, p = /data-post="([^"']+)"/g, f;
            for (; (f = p.exec(o[i])) !== null; ) {
              let d = f[1];
              !d || c[d] || /[^A-Za-z0-9]/.test(d) || (c[d] = 1, a.push(d));
            }
            !s || !a.length || r.push({ name: (n || "") + s, items: a.map(function(d) {
              return j({ title: " ", url: J(t, d), posterUrl: T[t].poster(d), type: "movie" });
            }) });
          }
          return r;
        }
        let ue = [/^new on netflix/i, /^top searches/i, /^only on netflix/i, /bollywood/i, /dubbed in hindi/i, /k-drama/i, /^anime/i, /us tv shows$/i, /bingeworthy/i, /exciting tv/i, /critically/i, /crime/i, /real life/i, /asian/i, /epic/i, /documentar/i];
        function Ce(e) {
          for (let t = 0; t < ue.length; t++)
            if (ue[t].test(e))
              return t;
          return ue.length;
        }
        function Ue(e, t) {
          return e === "nf" ? /netflix/i.test(t) ? t : "Netflix \xB7 " + t : (e === "pv" ? "Prime Video \xB7 " : "Hotstar \xB7 ") + t;
        }
        let Et = { nf: /^new on netflix/i, pv: /^latest movies/i, hs: /^latest releases/i }, kt = { nf: [/^new on netflix/i, /^bollywood movies/i], pv: [/^latest movies/i], hs: [/^latest releases/i] }, Ot = typeof manifest < "u" && !!(manifest && manifest.aio), L = null;
        function Nt() {
          return __async(this, null, function* () {
            if (L)
              return L;
            L = {};
            try {
              if (typeof getPreference == "function") {
                let e = U(yield b(Promise.resolve(getPreference("net77_titles")), 1500));
                e && typeof e == "object" && (L = e);
              }
            } catch (e) {
            }
            return L;
          });
        }
        function Rt() {
          try {
            if (typeof setPreference != "function")
              return;
            let e = Object.keys(L);
            e.length > 900 && e.slice(0, e.length - 900).forEach(function(t) {
              delete L[t];
            }), setPreference("net77_titles", JSON.stringify(L));
          } catch (e) {
          }
        }
        function Tt(e, t) {
          return __async(this, null, function* () {
            let n = yield Nt(), r = t.filter(function(o) {
              let i = G(o.url);
              return i && !n[e + ":" + i.id];
            });
            for (let o = 0; o < r.length; o += 10)
              yield Promise.all(r.slice(o, o + 10).map(function(i) {
                return __async(this, null, function* () {
                  let s = G(i.url);
                  try {
                    let a = yield X(T[e].post + "?id=" + encodeURIComponent(s.id) + "&t=" + C(), e, 1e4);
                    a && a.status === "y" && a.title && (n[e + ":" + s.id] = { t: w(a.title), y: k(a.year), k: (a.episodes || []).filter(Boolean).length ? "s" : "m" });
                  } catch (e2) {
                  }
                });
              }));
            return r.length && Rt(), t.map(function(o) {
              let i = G(o.url), s = i && n[e + ":" + i.id];
              return s ? j({ title: s.t, url: J(e, i.id, s.t), posterUrl: o.posterUrl, type: s.k === "s" ? "series" : "movie", year: s.y || void 0 }) : null;
            }).filter(Boolean);
          });
        }
        function Pt(e) {
          return __async(this, null, function* () {
            try {
              yield xe();
              let t = yield Promise.all(D.map(function(o) {
                return ce("/mobile/home?app=1", o, 25e3, true).catch(function() {
                  return "";
                });
              })), n = {};
              D.forEach(function(o, i) {
                n[o] = bt(t[i], o, "");
              }), n.nf.sort(function(o, i) {
                return Ce(o.name) - Ce(i.name);
              });
              let r = {};
              if (Ot)
                for (let o of D)
                  for (let i of kt[o]) {
                    let s = n[o].filter(function(c) {
                      return i.test(c.name);
                    })[0];
                    if (!s)
                      continue;
                    let a = yield Tt(o, s.items.slice(0, 20));
                    a.length && (r[Ue(o, s.name)] = a);
                  }
              else {
                let o = [], i = [];
                D.forEach(function(s) {
                  let a = n[s].filter(function(c) {
                    return Et[s].test(c.name);
                  })[0] || n[s][0];
                  a && o.push({ o: s, r: a }), n[s].forEach(function(c) {
                    c !== a && i.push({ o: s, r: c });
                  });
                }), o.concat(i).forEach(function(s) {
                  let a = Ue(s.o, s.r.name);
                  r[a] || (r[a] = s.r.items.slice(0, 40));
                });
              }
              if (!Object.keys(r).length)
                return e({ success: false, errorCode: "HOME_ERROR", message: "NetMirror's home page came back empty - try again in a minute." });
              e({ success: true, data: r });
            } catch (t) {
              e({ success: false, errorCode: "HOME_ERROR", message: String(t && t.message || t) });
            }
          });
        }
        function Ie(e, t) {
          return __async(this, null, function* () {
            try {
              let n = "";
              if (e === "nf") {
                let o = { "User-Agent": I, "X-Requested-With": "XMLHttpRequest", Referer: v + "/" }, i = null;
                try {
                  i = yield b(Promise.resolve(x(v + "/search.php?s=" + encodeURIComponent(t) + "&t=" + C(), o)), 15e3);
                } catch (e2) {
                  i = null;
                }
                if (!i || !i.body || Number(i.status) >= 400)
                  try {
                    i = yield b(Promise.resolve(x(lt + "/search.php?s=" + encodeURIComponent(t) + "&t=" + C(), o)), 15e3);
                  } catch (e2) {
                    i = i;
                  }
                n = i && i.body ? String(i.body) : "";
              }
              let r = U(n);
              return (!r || !r.searchResult) && (r = yield X(T[e].search + "?s=" + encodeURIComponent(t) + "&t=" + C(), e, 15e3)), (r && r.searchResult || []).map(function(o) {
                let i = w(o.id);
                return i ? j({ title: w(o.t) || "Untitled", url: J(e, i, w(o.t)), posterUrl: T[e].poster(i), type: /series/i.test(String(o.r || "")) ? "series" : "movie", year: k(o.y) || void 0 }) : null;
              }).filter(Boolean);
            } catch (e2) {
              return [];
            }
          });
        }
        function At(e, t) {
          return __async(this, null, function* () {
            try {
              let n = String(e || "").trim();
              if (!n)
                return t({ success: true, data: [] });
              let r = yield Promise.all(D.map(function(o) {
                return Ie(o, n);
              }));
              t({ success: true, data: [].concat.apply([], r) });
            } catch (n) {
              t({ success: false, errorCode: "SEARCH_ERROR", message: String(n && n.message || n) });
            }
          });
        }
        function De(e, t, n, r, o) {
          let i = k(String(r.s || "").replace(/\D/g, "")) || 1, s = k(String(r.ep || "").replace(/\D/g, "")) || 1;
          return Ne({ name: w(r.t) || "Episode " + s, url: JSON.stringify({ o: e, id: String(t), ep: String(r.id), t: n, s: i, e: s, y: o || 0, k: "s" }), season: i, episode: s, posterUrl: T[e].still(r.id), description: w(r.ep_desc), runtime: k(String(r.time || "").replace(/\D/g, "")) || null });
        }
        function Me(e, t, n, r, o, i) {
          return __async(this, null, function* () {
            let s = [];
            for (let a = r, c = 0; c < 30; a++, c++) {
              let p = yield X(T[e].episodes + "?s=" + encodeURIComponent(n) + "&series=" + encodeURIComponent(t) + "&t=" + C() + "&page=" + a, e, 15e3);
              if ((p && p.episodes || []).forEach(function(f) {
                f && f.id && s.push(De(e, t, o, f, i));
              }), !p || Number(p.nextPageShow || 0) !== 1)
                break;
            }
            return s;
          });
        }
        function xt(e) {
          let t = String(e || "").match(/(\d+)\s*h/), n = String(e || "").match(/(\d+)\s*m/);
          return (t ? Number(t[1]) * 60 : 0) + (n ? Number(n[1]) : 0) || null;
        }
        function Ct(e, t) {
          return __async(this, null, function* () {
            try {
              let n = G(e);
              if (!n)
                return t({ success: false, errorCode: "PARSE_ERROR", message: "Unknown Net77 link - open the title again from Net77's home or search." });
              let r = n.o, o = T[r];
              Ae().catch(function() {
              });
              let i = yield X(o.post + "?id=" + encodeURIComponent(n.id) + "&t=" + C(), r, 25e3);
              if (!i || i.status !== "y" || !i.title)
                return t({ success: false, errorCode: "NOT_FOUND", message: "NetMirror has no details for this title right now" + (i && i.error ? " (" + i.error + ")" : "") + "." });
              let s = w(i.title), a = function() {
                let u = String(i.match || "").match(/IMDb\s*([\d.]+)/i);
                return u ? Number(u[1]) : null;
              }(), c = { title: s, url: J(r, n.id, s), posterUrl: (o.bigPoster || o.poster)(n.id), bannerUrl: o.banner(n.id), year: k(i.year), description: w(i.desc || i.m_desc), score: a, tags: String(i.genre || "").split(",").map(w).filter(Boolean).slice(0, 5), cast: String(i.cast || i.short_cast || "").split(",").map(w).filter(Boolean).slice(0, 12).map(function(u) {
                return dt({ name: u });
              }), contentRating: w(i.ua) || void 0, recommendations: (i.suggest || []).slice(0, 15).map(function(u) {
                return u && u.id ? j({ title: " ", url: J(r, u.id), posterUrl: o.poster(u.id), type: "movie" }) : null;
              }).filter(Boolean) }, p = (i.episodes || []).filter(Boolean);
              if (!p.length)
                return c.type = "movie", c.duration = xt(i.runtime), c.episodes = [Ne({ name: "Full Movie", url: JSON.stringify({ o: r, id: String(n.id), ep: String(n.id), t: s, y: k(i.year) || 0, k: "m" }), season: 1, episode: 1, posterUrl: o.banner(n.id), description: c.description, runtime: c.duration })], t({ success: true, data: j(c) });
              let f = k(i.year), d = p.map(function(u) {
                return De(r, n.id, s, u, f);
              }), h = (i.season || []).filter(function(u) {
                return u && u.id;
              }), m = String(p[0].s || "").replace(/\D/g, ""), l = [];
              Number(i.nextPageShow || 0) === 1 && i.nextPageSeason && l.push(Me(r, n.id, i.nextPageSeason, 2, s, f)), h.forEach(function(u) {
                String(u.s) !== m && l.push(Me(r, n.id, u.id, 1, s, f));
              });
              for (let u = 0; u < l.length; u += 6)
                (yield Promise.all(l.slice(u, u + 6))).forEach(function(S) {
                  d = d.concat(S);
                });
              let g = {};
              d = d.filter(function(u) {
                let S = u.season + ":" + u.episode;
                return g[S] ? false : (g[S] = 1, true);
              }).sort(function(u, S) {
                return u.season - S.season || u.episode - S.episode;
              }), c.type = /anime/i.test(String(i.genre || "")) ? "anime" : "series", c.episodes = d, t({ success: true, data: j(c) });
            } catch (n) {
              t({ success: false, errorCode: "LOAD_ERROR", message: String(n && n.message || n) });
            }
          });
        }
        let Le = {};
        function Ut(e) {
          try {
            if (typeof btoa2 == "function")
              return btoa2(unescape(encodeURIComponent(e)));
          } catch (e2) {
          }
          try {
            return Buffer.from(e, "utf-8").toString("base64");
          } catch (e2) {
          }
          return "";
        }
        function He(e) {
          let t = {}, n = /([A-Z0-9-]+)=("([^"]*)"|[^,]*)/g, r;
          for (; (r = n.exec(e)) !== null; )
            t[r[1]] = r[3] != null ? r[3] : r[2];
          return t;
        }
        function je(e) {
          return String(e || "").match(/^https?:\/\/(.*?)(\/files\/[^?]*)(\?.*)?$/) || String(e || "").match(/^https?:\/\/([^\/]*)(\/[^?]*)(\?.*)?$/);
        }
        function Ge(e) {
          let t = String(e || "").split(/\r?\n/), n = { audio: [], video: [] };
          for (let r = 0; r < t.length; r++) {
            let o = t[r].trim();
            if (/^#EXT-X-MEDIA:/.test(o) && /TYPE=AUDIO/.test(o)) {
              let i = He(o.slice(13)), s = je(i.URI);
              s && n.audio.push({ lang: String(i.LANGUAGE || "und").toLowerCase(), name: w(String(i.NAME || "").replace(/^\d+\.\s*/, "").replace(/^\[\d+\]\s*/, "")) || i.LANGUAGE, host: s[1], path: s[2], query: s[3] || "", def: /YES/i.test(i.DEFAULT || "") });
            } else if (/^#EXT-X-STREAM-INF:/.test(o)) {
              let i = He(o.slice(18)), s = (t[r + 1] || "").trim(), a = je(s);
              a && n.video.push({ res: String(i.RESOLUTION || ""), host: a[1], path: a[2], query: a[3] || "" });
            }
          }
          return n;
        }
        function Be(e) {
          if (!e)
            return [];
          let t = [e];
          if (function(r) {
            /nm-cdn(\d+)\.[^\/]*$/.test(r) ? t.push(r.replace(/nm-cdn(\d+)\.([^\/]*)$/, "freecdn$1.$2")) : /freecdn(\d+)\.[^\/]*$/.test(r) && t.push(r.replace(/freecdn(\d+)\.([^\/]*)$/, "nm-cdn$1.$2"));
          }(e), e.indexOf("/") > 0) {
            let r = e.slice(e.lastIndexOf("/") + 1);
            r && t.push(r);
          }
          return t;
        }
        function Ve(e) {
          return __async(this, null, function* () {
            try {
              let t = yield b(Promise.resolve(x(e, { "User-Agent": I, Referer: H })), 9e3);
              return !!(t && Number(t.status) === 200 && /^\s*#EXTM3U/.test(String(t.body || "")));
            } catch (e2) {
              return false;
            }
          });
        }
        function le(e, t) {
          return e.replace(/\/(\d{3,4}p)\/\1\.m3u8$/, "/" + t + "/" + t + ".m3u8");
        }
        let fe = ["hin", "eng", "tam", "tel", "mal", "kan", "ben", "urd", "mar", "pan", "guj", "kor", "jpn"], Y = { hin: "Hindi", eng: "English", tam: "Tamil", tel: "Telugu", mal: "Malayalam", kan: "Kannada", ben: "Bengali", urd: "Urdu", mar: "Marathi", pan: "Punjabi", guj: "Gujarati", kor: "Korean", jpn: "Japanese", spa: "Spanish", fra: "French", deu: "German", ita: "Italian", por: "Portuguese", ara: "Arabic", tur: "Turkish", tha: "Thai", ind: "Indonesian", zho: "Chinese", chi: "Chinese" };
        function It(e, t, n) {
          return __async(this, null, function* () {
            let r = "";
            for (let o = 0; o < 2; o++) {
              let i;
              try {
                i = yield Ae();
              } catch (u) {
                return { err: "Net77 could not open a NetMirror session (" + String(u && u.message || u) + ")" };
              }
              let s = "t_hash_t=" + i.h + "; ott=" + t + "; hd=on", a = { "User-Agent": z, "X-Requested-With": Re, Referer: v + "/mobile/home?app=1", Cookie: s }, c = yield b(Promise.resolve(x(v + (t === "nf" ? "/mobile/playlist.php" : T[t].playlist) + "?id=" + encodeURIComponent(n) + "&t=" + encodeURIComponent(e.t || "") + "&tm=" + C(), a)), 2e4).catch(function() {
                return null;
              }), p = U(c && c.body);
              p && !Array.isArray(p) && (p = [p]);
              let f = p && p[0], d = f && f.sources || [];
              if (!d.length) {
                r = "NetMirror returned no video for this " + (e.ep && e.ep !== e.id ? "episode" : "title") + (c ? " (HTTP " + c.status + ")" : "");
                continue;
              }
              let h = String(d[0].file || "");
              if (/in=unknown/i.test(h)) {
                r = "NetMirror did not accept the session", ae();
                continue;
              }
              let m = /^https?:/.test(h) ? h : v + h, l = yield b(Promise.resolve(x(m, a)), 2e4).catch(function() {
                return null;
              }), g = Ge(l && l.body);
              if (!g.video.length) {
                if (l && Number(l.status) === 200 && /#EXTM3U/.test(String(l.body || "")))
                  return { err: "NetMirror has no video for this " + (e.ep && e.ep !== e.id ? "episode" : "title") + " yet (it is listed, but the video has not been added - often a 'coming soon' title)" };
                r = "NetMirror's playlist was empty" + (l ? " (HTTP " + l.status + ")" : ""), ae();
                continue;
              }
              if (g.video[0].path.indexOf("/" + Oe + "/") >= 0) {
                r = "NetMirror sent its promo clip instead of the video (session refused)", ae();
                continue;
              }
              return { item: f, master: g, file: h, cookie: s, mUrl: m, ref: v + "/", ua: z };
            }
            return { err: r };
          });
        }
        function Dt(e, t, n) {
          return __async(this, null, function* () {
            return It(e, t, n);
          });
        }
        let Mt = ["makhi1.top/s22.freecdn41.top", "makhi4.top/s22.freecdn41.top", "s21.freecdn4.top", "s0022.freecdn4.top/s21.freecdn4.top", "makhi12.top/s15.freecdn4.top", "s23.nm-cdn9.top", "s35.freecdn34.top"], Q = ["makhi1.top", "makhi4.top"], pe = { s10: ["s10.freecdn43.top", "s10.nm-cdn7.top"], s11: ["s11.nm-cdn8.top"], s12: ["s12.freecdn38.top", "s12.freecdn39.top"], s13: ["s13.freecdn2.top"], s14: ["s14.freecdn2.top"], s15: ["s15.freecdn4.top", "s15.freecdn13.top"], s20: ["s20.freecdn1.top"], s21: ["s21.freecdn4.top"], s22: ["s22.freecdn41.top"], s23: ["s23.nm-cdn9.top"], s24: ["s24.freecdn3.top"], s25: ["s25.nm-cdn6.top"], s26: ["s26.freecdn49.top", "s26.freecdn51.top"], s30: ["s30.freecdn31.top", "s30.freecdn35.top"], s35: ["s35.freecdn34.top", "s35.freecdn31.top"], s36: ["s36.freecdn34.top"] };
        function de(e) {
          return String(e || "").slice(String(e || "").lastIndexOf("/") + 1);
        }
        function Xe(e) {
          let t = de(e).match(/^(s\d+)\./i);
          return t ? t[1].toLowerCase() : "";
        }
        function qe(e, t) {
          let n = [], r = function(o) {
            o && n.indexOf(o) < 0 && n.push(o);
          };
          return e.forEach(function(o) {
            Be(o).forEach(r);
          }), e.forEach(function(o) {
            Be(o).forEach(function(s) {
              let a = de(s);
              a && Q.forEach(function(c) {
                r(c + "/" + a);
              });
            });
            let i = Xe(o);
            i && ((t || []).forEach(function(s) {
              if (Xe(s) === i) {
                r(s);
                let a = de(s);
                r(a), Q.forEach(function(c) {
                  r(c + "/" + a);
                });
              }
            }), (pe[i] || [i + ".freecdn4.top"]).forEach(function(s) {
              r(s), Q.forEach(function(a) {
                r(a + "/" + s);
              });
            }));
          }), n;
        }
        let he = null;
        function me() {
          return __async(this, null, function* () {
            if (he)
              return he;
            let e = Mt.slice();
            try {
              if (typeof getPreference == "function") {
                let t = yield b(Promise.resolve(getPreference("net77_hosts")), 1500), n = U(t);
                Array.isArray(n) && n.slice().reverse().forEach(function(r) {
                  if (typeof r == "string" && /^[a-z0-9.-]+(\/[a-z0-9.-]+)?$/i.test(r)) {
                    let o = e.indexOf(r);
                    o >= 0 && e.splice(o, 1), e.unshift(r);
                  }
                });
              }
            } catch (e2) {
            }
            return he = e, e;
          });
        }
        function Z(e) {
          return __async(this, null, function* () {
            let t = yield me(), n = false;
            if (e.slice().reverse().forEach(function(r) {
              if (!r || !/^[a-z0-9.-]+(\/[a-z0-9.-]+)?$/i.test(r))
                return;
              let o = t.indexOf(r);
              o !== 0 && (o > 0 && t.splice(o, 1), t.unshift(r), n = true);
            }), t.length > 16 && (t.length = 16), n)
              try {
                typeof setPreference == "function" && setPreference("net77_hosts", JSON.stringify(t));
              } catch (e2) {
              }
          });
        }
        function Lt(e, t) {
          return __async(this, null, function* () {
            let n = e.master.video[0], r = n.path + n.query, o = yield me(), i = qe([n.host].concat(e.master.audio.length ? [e.master.audio[0].host] : []).filter(Boolean), o);
            function s(p) {
              return __async(this, null, function* () {
                let f = {}, d = p.filter(function(m) {
                  return !m || f[m] ? false : (f[m] = 1, true);
                });
                if (!d.length)
                  return null;
                let h = yield Promise.all(d.map(function(m) {
                  return Ve("https://" + m + r);
                }));
                for (let m = 0; m < d.length; m++)
                  if (h[m])
                    return d[m];
                return null;
              });
            }
            let a = yield s(i);
            if (a)
              return Z([a]), a;
            let c = i.slice();
            try {
              let p = yield b(Promise.resolve(x(v + e.file.split("?")[0] + "?in=unknown::su", { "User-Agent": I, Referer: H, Cookie: e.cookie })), 15e3), f = Ge(p && p.body), d = [], h = [];
              f.audio.concat(f.video).forEach(function(l) {
                l.host && h.push(l.host), l.host && l.path.indexOf("/" + Oe + "/") < 0 && qe([l.host], o).forEach(function(g) {
                  d.push(g);
                });
              });
              let m = d.filter(function(l) {
                return c.indexOf(l) < 0;
              });
              if (a = yield s(m), m.forEach(function(l) {
                c.push(l);
              }), a)
                return Z([a]), a;
              h.length && Z(h);
            } catch (e2) {
            }
            try {
              let p = (yield me()).slice(0, 12);
              Object.keys(pe).forEach(function(d) {
                pe[d].forEach(function(h) {
                  p.push(Q[0] + "/" + h);
                });
              });
              let f = p.filter(function(d, h) {
                return c.indexOf(d) < 0 && p.indexOf(d) === h;
              });
              a = yield s(f), a && Z([a]);
            } catch (e2) {
            }
            return a;
          });
        }
        function Je(e, t, n, r) {
          return __async(this, null, function* () {
            let o = T[t].tag, i = yield Dt(e, t, n);
            if (i.err)
              return { err: i.err, code: "NO_STREAMS" };
            let s = yield Lt(i, t);
            if (!s)
              return { code: "HOSTS_BLOCKED", err: i.master.video[0].host ? "found this video, but its NetMirror server (" + i.master.video[0].host + ") did not answer. The server may be down, or blocked on your network - try again later" : "found this video, but NetMirror did not say which server holds it and it was not on any server seen so far. Try again in a few minutes, or play another title first" };
            let a = i.master.video[0], c = ["1080p", "720p", "480p"], p = yield Promise.all(c.map(function(l) {
              return le(a.path, l) === a.path ? Promise.resolve(true) : Ve("https://" + s + le(a.path, l) + a.query);
            })), f = c.filter(function(l, g) {
              return p[g];
            });
            f.length || f.push((a.path.match(/\/(\d{3,4}p)\.m3u8$/) || [0, "720p"])[1]);
            let d = (i.item && i.item.tracks || []).filter(function(l) {
              return l && /caption|subtitle/i.test(l.kind || "") && l.file;
            }).slice(0, 10).map(function(l) {
              let g = String(l.file).replace(/\\/g, "");
              return { url: /^\/\//.test(g) ? "https:" + g : /^https?:/.test(g) ? g : "https://subs.nfmirrorcdn.top" + g, label: w(l.label) || "English", lang: /english|^en/i.test(l.label || "") ? "en" : void 0 };
            });
            if (pt && i.mUrl && a.host === s && i.master.audio.every(function(l) {
              return l.host === s;
            })) {
              let l = [];
              i.master.audio.forEach(function(S) {
                let O = Y[S.lang] || S.name || S.lang;
                l.indexOf(O) < 0 && l.push(O);
              }), l.sort(function(S, O) {
                let A = fe.map(function(R) {
                  return Y[R];
                }).indexOf(S), P = fe.map(function(R) {
                  return Y[R];
                }).indexOf(O);
                return (A < 0 ? 99 : A) - (P < 0 ? 99 : P);
              });
              let g = l.length > 1 ? "Multi-audio: " + l.slice(0, 4).join(", ") + (l.length > 4 ? " +" + (l.length - 4) : "") : l[0] || "Original audio", u = { url: i.mUrl, source: o + " \xB7 " + g + " [" + f[0] + "]", quality: f[0], headers: { "User-Agent": i.ua || I, Referer: i.ref || H, Cookie: i.cookie } };
              return d.length && (u.subtitles = d), { data: [se(u)] };
            }
            let h = [], m = function(l) {
              return "https://" + s + le(a.path, l) + a.query;
            };
            if (!i.master.audio.length)
              f.slice(0, r.quals || 3).forEach(function(l) {
                let g = { url: m(l), source: o + " [" + l + "]", quality: l, headers: { "User-Agent": I, Referer: H } };
                d.length && (g.subtitles = d), h.push(se(g));
              });
            else {
              let l = {};
              i.master.audio.forEach(function(u) {
                l[u.lang] || (l[u.lang] = u);
              });
              let g = fe.filter(function(u) {
                return l[u];
              });
              i.master.audio.forEach(function(u) {
                u.def && g.indexOf(u.lang) < 0 && g.push(u.lang);
              }), g.length || g.push(i.master.audio[0].lang), g.slice(0, r.langs || 5).forEach(function(u, S) {
                let O = l[u], A = Y[u] || O.name || u;
                f.filter(function(P, R) {
                  return S === 0 ? R < (r.quals || 3) : R < Math.min(2, r.quals || 3);
                }).forEach(function(P) {
                  let R = P === "1080p" ? "1920x1080" : P === "720p" ? "1280x720" : "854x480", ee = P === "1080p" ? 3e6 : P === "720p" ? 15e5 : 8e5, te = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",LANGUAGE="` + u + '",NAME="' + A + '",DEFAULT=YES,AUTOSELECT=YES,URI="https://' + s + O.path + O.query + `"
#EXT-X-STREAM-INF:BANDWIDTH=` + ee + ",RESOLUTION=" + R + `,AUDIO="aud"
` + m(P) + `
`, Ke = { url: "magic_m3u8:" + Ut(te), source: o + " \xB7 " + A + " [" + P + "]", quality: P, headers: { "User-Agent": I, Referer: H, Origin: v } };
                  d.length && (Ke.subtitles = d), h.push(se(Ke));
                });
              });
            }
            return h.length ? { data: h } : { err: "no playable quality for this video", code: "NO_STREAMS" };
          });
        }
        function $e(e) {
          return w(e).toLowerCase().replace(/&/g, " and ").replace(/\([^)]*\)|\[[^\]]*\]/g, " ").replace(/[^a-z0-9]+/g, " ").replace(/\b(the|a|an)\b/g, " ").replace(/\s+/g, " ").trim();
        }
        function Ht(e, t, n, r, o) {
          return __async(this, null, function* () {
            let i = function(c) {
              let p = (c || []).filter(function(f) {
                return f && f.id && (k(String(f.s || "").replace(/\D/g, "")) || 1) === r && k(String(f.ep || "").replace(/\D/g, "")) === o;
              })[0];
              return p ? String(p.id) : null;
            }, s = i(n.episodes);
            if (s)
              return s;
            let a = (n.season || []).filter(function(c) {
              return c && c.id && k(c.s) === r;
            })[0];
            if (!a)
              return null;
            for (let c = 1; c <= 6; c++) {
              let p = yield X(T[e].episodes + "?s=" + encodeURIComponent(a.id) + "&series=" + encodeURIComponent(t) + "&t=" + C() + "&page=" + c, e, 12e3);
              if (s = i(p && p.episodes), s)
                return s;
              if (!p || Number(p.nextPageShow || 0) !== 1)
                break;
            }
            return null;
          });
        }
        function jt(e, t) {
          return __async(this, null, function* () {
            let n = $e(t.t);
            if (!n)
              return null;
            let r = (yield Ie(e, t.t)).filter(function(o) {
              return $e(o.title) === n;
            }).slice(0, 3);
            for (let o of r) {
              let i = G(o.url), s = yield X(T[e].post + "?id=" + encodeURIComponent(i.id) + "&t=" + C(), e, 12e3).catch(function() {
                return null;
              });
              if (!s || s.status !== "y")
                continue;
              let a = k(s.year), c = (s.episodes || []).filter(Boolean).length > 0;
              if (c !== (t.k === "s") || t.y && a && Math.abs(t.y - a) > 1)
                continue;
              if (!c)
                return { o: e, id: i.id, ep: i.id, t: w(s.title) };
              let p = yield Ht(e, i.id, s, t.s, t.e);
              if (p)
                return { o: e, id: i.id, ep: p, t: w(s.title) };
            }
            return null;
          });
        }
        function Gt(e, t) {
          return __async(this, null, function* () {
            try {
              let n = G(e);
              if (!n)
                return t({ success: false, errorCode: "PARSE_ERROR", message: "Unknown Net77 link - open the title again." });
              let r = n.o, o = String(n.ep || n.id), i = r + ":" + o, s = Le[i];
              if (s && Date.now() - s.t < 20 * 6e4)
                return t({ success: true, data: s.data });
              let a = n.k === "s" || n.k !== "m" && n.ep && n.ep !== n.id ? "s" : "m", c = { t: n.t, y: k(n.y) || 0, k: a, s: k(n.s) || 1, e: k(n.e) || 1 }, p = Date.now(), f = Je(n, r, o, { langs: 5 }).catch(function(u) {
                return { err: String(u && u.message || u), code: "STREAM_ERROR" };
              }), d = D.filter(function(u) {
                return u !== r;
              }).map(function(u) {
                if (!c.t)
                  return Promise.resolve(null);
                let S = jt(u, c).then(function(O) {
                  return O ? Je(O, u, O.ep, { langs: 3, quals: 2 }) : null;
                }).catch(function() {
                  return null;
                });
                return b(S, 24e3).catch(function() {
                  return null;
                });
              }), h = yield f, m = yield b(Promise.all(d), Math.max(3e3, 26e3 - (Date.now() - p))).catch(function() {
                return [];
              }), l = h && h.data || [], g = {};
              if (D.filter(function(u) {
                return u !== r;
              }).forEach(function(u, S) {
                g[u] = m[S];
              }), D.forEach(function(u) {
                u !== r && g[u] && g[u].data && (l = l.concat(g[u].data));
              }), !l.length)
                return t({ success: false, errorCode: h && h.code || "NO_STREAMS", message: "Net77 (" + T[r].tag + "): " + (h && h.err || "no links") + "." });
              Le[i] = { t: Date.now(), data: l }, t({ success: true, data: l });
            } catch (n) {
              t({ success: false, errorCode: "STREAM_ERROR", message: String(n && n.message || n) });
            }
          });
        }
        globalThis.getHome = Pt, globalThis.search = At, globalThis.load = Ct, globalThis.loadStreams = Gt, ut();
      })(typeof http_get < "u" ? http_get : void 0, typeof http_post < "u" ? http_post : void 0);
    })();
    Object.assign(globalThis, PluginModule);
  })(
    sandbox,
    PLUGIN_MANIFEST,
    _http_get,
    _http_post,
    _getPreference,
    _setPreference,
    _atob,
    _btoa,
    MultimediaItem,
    Episode,
    StreamResult,
    Actor,
    Trailer,
    Subtitle
  );
  _pluginApi = sandbox;
  return _pluginApi;
}
function _callSky(fn, arg, timeoutMs) {
  return new Promise(function(resolve) {
    if (typeof fn !== "function")
      return resolve({ success: false, message: "Missing Skystream function" });
    var done = false;
    var timer = setTimeout(function() {
      if (!done) {
        done = true;
        resolve({ success: false, message: "Timeout" });
      }
    }, timeoutMs || 28e3);
    try {
      fn(arg, function(res) {
        if (!done) {
          done = true;
          clearTimeout(timer);
          resolve(res || { success: false });
        }
      });
    } catch (err) {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve({ success: false, message: String(err && err.message || err) });
      }
    }
  });
}
function _normTitle(s) {
  return String(s || "").toLowerCase().replace(/['’`]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}
function _getTmdbMeta(tmdbId, mediaType) {
  return __async(this, null, function* () {
    var isTv = mediaType === "tv" || mediaType === "series";
    var endpoint = isTv ? "tv" : "movie";
    var url = "https://api.themoviedb.org/3/" + endpoint + "/" + encodeURIComponent(String(tmdbId)) + "?api_key=" + TMDB_API_KEY + "&language=en-US";
    var res = yield fetch(url);
    if (!res.ok)
      throw new Error("TMDB lookup failed: " + res.status);
    var data = yield res.json();
    var title = isTv ? data.name || data.original_name : data.title || data.original_title;
    var origTitle = isTv ? data.original_name : data.original_title;
    var dateStr = isTv ? data.first_air_date : data.release_date;
    var year = dateStr ? parseInt(String(dateStr).slice(0, 4), 10) : 0;
    return {
      title: String(title || "").trim(),
      originalTitle: String(origTitle || "").trim(),
      year: isNaN(year) ? 0 : year,
      isTv
    };
  });
}
function _scoreCandidate(item, meta) {
  var candNorm = _normTitle(item && (item.title || item.name));
  var targetNorm = _normTitle(meta.title);
  var origNorm = _normTitle(meta.originalTitle);
  var score = 0;
  if (!candNorm)
    return -1e3;
  if (candNorm === targetNorm || origNorm && candNorm === origNorm)
    score += 100;
  else if (candNorm.indexOf(targetNorm) === 0 || targetNorm.indexOf(candNorm) === 0)
    score += 60;
  else {
    var words = targetNorm.split(" ").filter(Boolean);
    var matched = words.filter(function(w) {
      return (" " + candNorm + " ").indexOf(" " + w + " ") >= 0;
    }).length;
    if (words.length)
      score += Math.round(matched / words.length * 50);
  }
  var itemYear = parseInt(String(item && item.year || ""), 10) || 0;
  if (!itemYear) {
    var ym = String(item && (item.title || item.name) || "").match(/\b(19\d\d|20\d\d)\b/);
    if (ym)
      itemYear = parseInt(ym[1], 10);
  }
  if (meta.year && itemYear) {
    if (itemYear === meta.year)
      score += 25;
    else if (Math.abs(itemYear - meta.year) <= 1)
      score += 10;
    else
      score -= 15;
  }
  var t = String(item && item.type || "").toLowerCase();
  if (t) {
    var looksTv = /series|tv|show|anime|drama/.test(t);
    var looksMovie = /movie|film/.test(t);
    if (meta.isTv && looksTv)
      score += 15;
    if (!meta.isTv && looksMovie)
      score += 15;
    if (meta.isTv && looksMovie && !looksTv)
      score -= 20;
    if (!meta.isTv && looksTv && !looksMovie)
      score -= 20;
  }
  return score;
}
function _detectQuality(s) {
  var text = String(s && (s.quality || s.source || s.name || s.url) || "");
  var m = text.match(/\b(2160p|4k|1080p|720p|480p|360p)\b/i);
  if (m)
    return m[1].toUpperCase() === "4K" ? "2160p" : m[1].toLowerCase();
  return "Auto";
}
function _detectType(url) {
  var u = String(url || "").toLowerCase();
  if (u.indexOf(".m3u8") >= 0 || u.indexOf("hls") >= 0 || u.indexOf("playlist") >= 0)
    return "m3u8";
  if (u.indexOf(".mp4") >= 0 || u.indexOf(".mkv") >= 0 || u.indexOf("googleusercontent.com") >= 0 || u.indexOf("mp4-proxy") >= 0)
    return "mp4";
  return "m3u8";
}
function _mapStream(s) {
  if (!s || !s.url)
    return null;
  var urlStr = String(s.url);
  if (urlStr.indexOf("magic_m3u8:") === 0)
    return null;
  var quality = _detectQuality(s);
  var sourceLabel = String(s.source || s.name || PROVIDER_NAME).trim();
  var out = {
    name: PROVIDER_NAME + " - " + quality,
    title: sourceLabel,
    url: urlStr,
    quality,
    type: _detectType(s.url),
    provider: PROVIDER_ID
  };
  if (s.headers && typeof s.headers === "object" && Object.keys(s.headers).length) {
    out.headers = s.headers;
  }
  if (Array.isArray(s.subtitles) && s.subtitles.length) {
    out.subtitles = s.subtitles.map(function(sub) {
      return {
        url: sub.url,
        lang: sub.lang || sub.label || "en",
        label: sub.label || sub.lang || "English"
      };
    });
  }
  return out;
}
function getStreams(tmdbId, mediaType, season, episode) {
  return __async(this, null, function* () {
    try {
      var api = _loadSkystreamPlugin();
      var meta = yield _getTmdbMeta(tmdbId, mediaType);
      if (!meta.title)
        return [];
      var queries = [meta.title];
      var cleanTitle = meta.title.replace(/[:–—-]+/g, " ").replace(/\s+/g, " ").trim();
      if (cleanTitle && cleanTitle !== meta.title)
        queries.push(cleanTitle);
      if (meta.originalTitle && queries.indexOf(meta.originalTitle) < 0)
        queries.push(meta.originalTitle);
      var items = [];
      for (var q = 0; q < queries.length && !items.length; q++) {
        var searchRes = yield _callSky(api.search, queries[q], 15e3);
        if (searchRes && searchRes.success !== false && Array.isArray(searchRes.data) && searchRes.data.length) {
          items = searchRes.data;
        }
      }
      if (!items.length)
        return [];
      var ranked = items.filter(function(it) {
        return it && it.url;
      }).map(function(it) {
        return { item: it, score: _scoreCandidate(it, meta) };
      }).sort(function(a, b) {
        return b.score - a.score;
      });
      if (!ranked.length)
        return [];
      var targetSeason = parseInt(season, 10) || 1;
      var targetEpisode = parseInt(episode, 10) || 1;
      for (var c = 0; c < Math.min(2, ranked.length); c++) {
        var chosen = ranked[c].item;
        var loadRes = yield _callSky(api.load, chosen.url, 15e3);
        var details = loadRes && loadRes.success !== false && loadRes.data ? loadRes.data : null;
        if (!details)
          continue;
        var epUrl = null;
        var episodes = Array.isArray(details.episodes) ? details.episodes : [];
        if (meta.isTv) {
          var exactEp = episodes.find(function(ep) {
            return Number(ep.season || 1) === targetSeason && Number(ep.episode || 0) === targetEpisode;
          });
          if (exactEp && exactEp.url)
            epUrl = exactEp.url;
        } else {
          if (episodes.length && episodes[0] && episodes[0].url) {
            epUrl = episodes[0].url;
          } else if (details.url) {
            epUrl = details.url;
          }
        }
        if (!epUrl)
          continue;
        var streamRes = yield _callSky(api.loadStreams, epUrl, 20e3);
        var rawStreams = streamRes && streamRes.success !== false && Array.isArray(streamRes.data) ? streamRes.data : [];
        if (rawStreams.length) {
          var seen = /* @__PURE__ */ Object.create(null);
          var mapped = [];
          for (var i = 0; i < rawStreams.length; i++) {
            var m = _mapStream(rawStreams[i]);
            if (m && !seen[m.url]) {
              seen[m.url] = 1;
              mapped.push(m);
            }
          }
          if (mapped.length)
            return mapped;
        }
      }
      return [];
    } catch (err) {
      console.error("[" + PROVIDER_NAME + "] Error:", err && err.message || err);
      return [];
    }
  });
}
module.exports = { getStreams };
