/**
 * Porch & Passport — Boutique Travel Portal API
 *
 * DATA_MODE=local (default): reads/writes JSON files in /data — no Azure account needed.
 * DATA_MODE=azure: swap in Azure SQL Database via the connection string in .env
 *                  (see /sql/schema.sql for the table definitions used in production).
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const experiencesRouter = require('./routes/experiences');
const itinerariesRouter = require('./routes/itineraries');
const hostsRouter = require('./routes/hosts');
const bookingsRouter = require('./routes/bookings');
const messagesRouter = require('./routes/messages');
const conciergeRouter = require('./routes/concierge');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    dataMode: process.env.DATA_MODE || 'local',
    service: 'wayfarer-travel-portal-api'
  });
});

app.use('/api/experiences', experiencesRouter);
app.use('/api/itineraries', itinerariesRouter);
app.use('/api/hosts', hostsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/concierge', conciergeRouter);

app.listen(PORT, () => {
  console.log(`Porch & Passport API running on http://localhost:${PORT}`);
  console.log(`Data mode: ${process.env.DATA_MODE || 'local'}`);
});
