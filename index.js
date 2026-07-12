/**
 * Azure Function: RecommendItinerary
 * ------------------------------------
 * HTTP-triggered function that builds a day-by-day itinerary from the
 * curated experience inventory, scored against the traveler's stated
 * interests. Deployed independently of the main App Service so it can
 * scale on its own (consumption plan) as recommendation traffic grows.
 *
 * Exported both as:
 *  - `module.exports` (Azure Functions runtime entry point, `context, req`)
 *  - `recommendItinerary()` (plain function reused by the local Express API
 *     in server-less-free local dev, and unit-testable in isolation)
 */
const path = require('path');
const experiences = require('../../data/experiences.json');

const INTEREST_TAG_MAP = {
  'Food': 'food',
  'Craft & Artisans': 'craft',
  'Outdoors': 'outdoors',
  'Culture & History': 'culture',
  'Coastal': 'sea',
  'Mountains': 'mountains',
  'Slow travel': 'family'
};

function recommendItinerary({ region, days, interests = [] }) {
  const wantedTags = interests.map(i => INTEREST_TAG_MAP[i]).filter(Boolean);

  let pool = experiences.filter(e => e.region === region);
  if (pool.length === 0) pool = experiences.slice(); // fall back to full inventory

  if (wantedTags.length) {
    pool = [...pool].sort((a, b) => {
      const score = e => e.tags.filter(t => wantedTags.includes(t)).length;
      return score(b) - score(a);
    });
  }

  const plan = [];
  for (let day = 1; day <= days; day++) {
    const pick = pool[(day - 1) % pool.length];
    plan.push({ day, experienceId: pick.id, title: pick.title, price: pick.price });
  }
  return plan;
}

// Azure Functions HTTP entry point
module.exports = async function (context, req) {
  const { region, days, interests } = req.body || {};
  if (!region || !days) {
    context.res = { status: 400, body: { error: 'region and days are required' } };
    return;
  }
  const plan = recommendItinerary({ region, days, interests });
  context.res = { status: 200, body: { region, days, plan } };
};

// Also export the plain function for local reuse (see backend/routes/itineraries.js)
module.exports.recommendItinerary = recommendItinerary;
