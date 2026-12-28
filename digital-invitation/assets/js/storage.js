/* Draft persistence. localStorage can be blocked, full or hold old data,
   so every call is guarded and reports success as a boolean. */
(function (App) {
  "use strict";
  var KEY = "invitationsyari.draft.v1";
  App.storage = {
    load: function () {
      try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; }
    },
    save: function (state) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
    },
    clear: function () {
      try { localStorage.removeItem(KEY); return true; } catch (e) { return false; }
    }
  };
})(window.App = window.App || {});
