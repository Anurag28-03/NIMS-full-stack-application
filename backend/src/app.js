import express from 'express';
import cors from 'cors';
import userRoutes from './routes/userRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';


const app = express();

// Middleware
app.use(express.json());

// CORS setup
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/settings', settingsRoutes);

export default app;