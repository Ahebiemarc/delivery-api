import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Import des routes (à créer)
import authRoutes from './routes/auth.route';
import orderRoutes from './routes/order.route';
import driverRoutes from './routes/driver.route';
import adminRoutes from './routes/admin.route';
dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route de test
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'API is running' });
});

// Utilisation des routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/admin', adminRoutes);

// Gestionnaire d'erreurs (simple)
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

export default app;
