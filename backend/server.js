const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/patients', require('./routes/patients'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/packages', require('./routes/packages'));
app.use('/api/vaccines', require('./routes/vaccines'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api', require('./routes/tracking'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', name: 'Bệnh Viện Nhi Đồng - API Server' });
});

app.listen(PORT, () => {
  console.log(`🏥 Hospital API Server running at http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
});
