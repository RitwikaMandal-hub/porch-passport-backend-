const express = require('express');
const router = express.Router();
const store = require('../data/store');

// GET /api/messages/thread/:userId/:hostId
router.get('/thread/:userId/:hostId', async (req, res) => {
  try {
    const { userId, hostId } = req.params;
    res.json(await store.getMessageThread(userId, hostId));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/messages  { userId, hostId, from: 'traveler'|'host', text }
// In production this also publishes to Azure Web PubSub so the other
// party's client updates in real time without polling.
router.post('/', async (req, res) => {
  try {
    const { userId, hostId, from, text } = req.body;
    if (!userId || !hostId || !from || !text) {
      return res.status(400).json({ error: 'userId, hostId, from, text are required' });
    }
    const message = await store.createMessage({ userId, hostId, from, text });
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
