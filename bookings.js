const express = require('express');
const router = express.Router();
const store = require('../data/store');
const { processBooking } = require('../azure-functions/ProcessBooking');

router.get('/', async (req, res) => {
  try {
    res.json(await store.getBookings());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/bookings
 * body: { userId, experienceId, date, travelers }
 *
 * Creates the booking record, then hands off to the ProcessBooking function
 * (the same code that runs as an Azure Function triggered off an Azure
 * Storage Queue message in production) to confirm availability and
 * generate a confirmation.
 */
router.post('/', async (req, res) => {
  try {
    const { userId, experienceId, date, travelers } = req.body;
    if (!userId || !experienceId || !date || !travelers) {
      return res.status(400).json({ error: 'userId, experienceId, date, travelers are required' });
    }

    const experience = await store.getExperienceById(experienceId);
    if (!experience) return res.status(404).json({ error: 'Experience not found' });

    const booking = await store.createBookingRecord({ userId, experienceId, date, travelers });
    const result = processBooking(booking, experience);
    const updated = await store.updateBookingResult(booking.id, {
      status: result.status,
      total: result.total,
      confirmationCode: result.confirmationCode
    });

    res.status(201).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
