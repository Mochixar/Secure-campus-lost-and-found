const express = require('express');
const cors = require('cors');
const path = require('path');

const itemsRouter = require('./routes/items');
const claimsRouter = require('./routes/claims');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Health Check Endpoint for Continuous Monitoring
app.get('/healthz', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date().toISOString(), system: 'Campus ClaimGuard API' });
});

// API Routes
app.use('/api/items', itemsRouter);
app.use('/api/claims', claimsRouter);

module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`[Campus ClaimGuard] Server running on port ${PORT}`);
  });
}
//Verified for week 8 presentation