const express = require('express');
const router = express.Router();
const store = require('../data/store');

// GET /api/experiences?region=&tag=
router.get('/', async (req, res) => {
  try {
    const { region, tag } = req.query;
    const experiences = await store.getExperiences({ region, tag });
    res.json(experiences);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const item = await store.getExperienceById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Experience not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
