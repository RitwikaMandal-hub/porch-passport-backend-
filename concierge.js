const express = require('express');
const router = express.Router();

/**
 * POST /api/concierge/ask  { message }
 *
 * Rule-based demo assistant. In production this endpoint would call
 * Azure OpenAI (or Azure AI Language for intent detection) plus the
 * traveler's live booking data from Azure SQL, so it can actually
 * rebook, look up nearby vetted experiences, or escalate to a human.
 */
router.post('/ask', (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'message is required' });

  const text = message.toLowerCase();
  let reply;
  if (text.includes('flight') || text.includes('delay')) {
    reply = "Sorry to hear that — I've notified your host about the delay and adjusted your pickup window.";
  } else if (text.includes('restaurant') || text.includes('eat')) {
    reply = "Based on your current stop, I'd suggest a nearby family-run spot. Want directions?";
  } else if (text.includes('reschedule') || text.includes('cancel')) {
    reply = "I can move your booking to another available slot this week — what day works best?";
  } else if (text.includes('safe') || text.includes('night')) {
    reply = "This area is generally safe after dark near the main square. I'd avoid the unlit riverside path.";
  } else {
    reply = "Got it — I've logged this to your trip file and a member of our concierge team will follow up shortly.";
  }

  res.json({ reply, respondedAt: new Date().toISOString() });
});

module.exports = router;
