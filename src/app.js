import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';
import { createApolloServer } from './graphql/index.js';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const createApp = async () => {
  const app = express();

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors({ origin: '*', credentials: true }));
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: { status: 'error', message: 'Quá nhiều request, vui lòng thử lại sau.' } });
  app.use('/api', limiter);

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Swagger UI
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'E-Commerce API Docs',
  }));
  app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

  app.use('/api/auth', authRoutes);
  app.use('/api/users', authRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/orders', orderRoutes);

  const gqlMiddleware = await createApolloServer();
  app.use('/graphql', cors(), express.json(), gqlMiddleware);

  app.get('/', (req, res) => res.json({
    message: 'E-Commerce API is running!',
    docs: '/api-docs',
    graphql: '/graphql',
    version: '1.0.0',
  }));

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

export default createApp;
