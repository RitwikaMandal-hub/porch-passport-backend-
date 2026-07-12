const express = require('express');
const router = express.Router();
const store = require('../data/store');

router.get('/', async (req, res) => {
  try {
    res.json(await store.getHosts());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const host = await store.getHostById(req.params.id);
    if (!host) return res.status(404).json({ error: 'Host not found' });
    res.json(host);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/hosts/apply — new host application. In production this would
// also drop a message onto an Azure Storage Queue for manual review before
// `verified` is flipped to true by a human.
router.post('/apply', async (req, res) => {
  try {
    const { name, offer, region } = req.body;
    if (!name || !offer) return res.status(400).json({ error: 'name and offer are required' });
    const host = await store.createHostApplication({ name, offer, region });
    res.status(201).json({ message: 'Application received — pending review.', host });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
