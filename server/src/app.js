import cors from 'cors';
import express from 'express';
import bookingsRoutes from './routes/bookings.routes.js';
import carsRoutes from './routes/cars.routes.js';
import currencyRoutes from './routes/currency.routes.js';
import { createHttpError, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/cars', carsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/rates', currencyRoutes);

app.use((req, res, next) => {
  next(createHttpError(404, 'Route not found'));
});

app.use(errorHandler);

export default app;
