/**
 * Picks the datastore implementation based on DATA_MODE:
 *   DATA_MODE=local (default) -> localStore.js, JSON files, zero setup
 *   DATA_MODE=azure           -> sqlStore.js, real Azure SQL Database
 *
 * Every route file imports from here and never needs to know which one
 * is actually running.
 */
module.exports = process.env.DATA_MODE === 'azure'
  ? require('./sqlStore')
  : require('./localStore');
