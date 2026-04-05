const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const clientRoutes = require('./routes/clients');
const dealRoutes = require('./routes/deals');
const followUpRoutes = require('./routes/followUps');
const paymentRoutes = require('./routes/payments');
const logRoutes = require('./routes/logs');
const statRoutes = require('./routes/stats');

dotenv.config();

const app = express();

if (!process.env.MONGO_URI) {
  console.error("CRITICAL: MONGO_URI is not defined in backend/.env");
  console.log("Please create a backend/.env with your MongoDB string.");
  process.exit(1);
}

connectDB();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/deals', dealRoutes);
app.use('/api/follow-ups', followUpRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/stats', statRoutes);

app.get('/', (req, res) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
