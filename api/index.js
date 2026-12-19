const { createApp } = require('./server');

let app;

function getApp() {
  if (!app) {
    app = createApp();
  }
  return app;
}

module.exports = (req, res) => {
  const { server } = getApp();
  server.emit('request', req, res);
};
