import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes will be imported here
import examRoutes from './routes/exam.routes';
import hallRoutes from './routes/hall.routes';
import studentRoutes from './routes/student.routes';
import invigilatorRoutes from './routes/invigilator.routes';
import allocationRoutes from './routes/allocation.routes';
import userRoutes from './routes/user.routes';
import statsRoutes from './routes/stats.routes';

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Exam Allocation API is running' });
});

// Setup routes
app.use('/api/exams', examRoutes);
app.use('/api/halls', hallRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/invigilators', invigilatorRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stats', statsRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
