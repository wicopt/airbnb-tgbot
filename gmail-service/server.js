// server.js
require('dotenv').config();
const express = require('express');
const syncService = require("./services/syncServiceInstance");
require("./config/scheduler");

const app = express();
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Сервер запущен`);

  // разовый синк при старте, только пока отлаживаешь
  syncService.sync('my-group')
    .then(r => console.log('Синк при старте:', r))
    .catch(e => console.error('Синк при старте упал:', e));
});