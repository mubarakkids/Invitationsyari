/* Paste your Apps Script Web app URL (ends in /exec) between the quotes. */
(function (App) {
  "use strict";
  App.API_URL = "https://script.google.com/macros/s/AKfycbzm7qqbbfiXPofPyL1wnTD1PCYDts4m61Dadx3gddnSTxSYm8wKfoXpL0NjnQ_r5TW6/exec";

  App.api = {
    ready: function () { return !!App.API_URL; },
    /* A plain string body avoids a CORS preflight, which Apps Script cannot answer. */
    call: function (query, body) {
      var ctl = new AbortController();
      var timer = setTimeout(function () { ctl.abort(); }, 30000);
      var opt = { signal: ctl.signal };
      if (body) { opt.method = "POST"; opt.body = JSON.stringify(body); }
      return fetch(App.API_URL + (query || ""), opt)
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) { var e = new Error(j.error); e.server = true; e.gone = j.gone; throw e; }
          return j;
        })
        .catch(function (e) {
          if (!e.server) e.message = "Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.";
          throw e;
        })
        .finally(function () { clearTimeout(timer); });
    }
  };
})(window.App = window.App || {});
