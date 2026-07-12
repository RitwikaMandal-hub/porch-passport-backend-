const express = require('express');
const router = express.Router();
const { recommendItinerary } = require('../azure-functions/RecommendItinerary');

/**
 * POST /api/itineraries/generate
 * body: { region, days, interests: [] }
 *
 * This calls the SAME logic that ships as the standalone Azure Function
 * in /azure-functions/RecommendItinerary — locally it's just called as a
 * plain module; in Azure it's invoked over HTTP as a serverless function
 * so it can scale independently of the main API.
 */
router.post('/generate', (req, res) => {
  const { region, days, interests } = req.body;
  if (!region || !days) {
    return res.status(400).json({ error: 'region and days are required' });
  }
  const plan = recommendItinerary({ region, days, interests: interests || [] });
  res.json({ region, days, plan });
});

module.exports = router;
