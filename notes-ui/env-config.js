(function(window) {
  window.env = window.env || {};

  // Environment variables will be injected here during deployment
  window.env.API_URL = '${API_URL}';
  window.env.WS_URL = '${WS_URL}';
})(this);
