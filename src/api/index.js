/*
 * @Author: Donghao Chen
 * @LastEditors: Donghao Chen
 * @Description:
 */
const express = require('express');
const cors = require('cors');
const requestLogger = require('./middlewares/requestLogger');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/authRoutes');
const userManagementRoutes = require('./routes/userManagementRoutes');
const menuRoutes = require('./routes/menuRoutes');
const roleRoutes = require('./routes/roleRoutes');
const permissionRoutes = require('./routes/permissionRoutes');
const config = require('../infrastructure/config');
const logger = require('../infrastructure/logger');

const promClient = require('prom-client');
const collectDefaultMetrics = promClient.collectDefaultMetrics;
collectDefaultMetrics({ prefix: 'backend_v2_' });

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', promClient.register.contentType);
  res.send(await promClient.register.metrics());
});

app.use(requestLogger);

app.use('/api/auth', authRoutes);
app.use('/api/users', userManagementRoutes);
app.use('/api/menus', menuRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/permissions', permissionRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((req, res, next) => {
  const error = new Error('资源未找到');
  error.statusCode = 404;
  error.code = 'NOT_FOUND';
  next(error);
});

app.use(errorHandler);

if (require.main === module) {
  app.listen(config.port, () => {
    logger.info(`Backend-v2 server is running on port ${config.port}`);
  });
}

module.exports = app;
