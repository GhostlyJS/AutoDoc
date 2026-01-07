import express from 'express';
import swaggerUi from 'swagger-ui-express';
import documentationRoutes from './routes/documentation.js';
import healthRoutes from './routes/health.js';
import { swaggerDefinition } from './swagger.js';
import config from '../config/index.js';

/**
 * Configuration du serveur API REST
 */
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/health', healthRoutes);
app.use('/api/documentation', documentationRoutes);

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDefinition, {
  swaggerOptions: {
    persistAuthorization: true,
  },
  customCss: '.swagger-ui .topbar { display: none }',
}));

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.path} not found`,
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(config.env === 'development' && { stack: err.stack }),
  });
});

// Start server
const server = app.listen(config.port, () => {
  console.log(`\n[Auto Doc Generator API]`);
  console.log(`Server running on port ${config.port}`);
  console.log(`Environment: ${config.env}`);
  console.log(`Health check: http://localhost:${config.port}/health`);
  console.log(`API Docs (Swagger): http://localhost:${config.port}/api-docs`);
  console.log(`API: http://localhost:${config.port}/api/documentation\n`);
});

export default server;
