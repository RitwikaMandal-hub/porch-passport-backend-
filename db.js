/**
 * Azure SQL connection pool, shared across the app.
 * Requires AZURE_SQL_CONNECTION_STRING in .env — see .env.example and
 * docs/DEPLOY_BACKEND_TO_AZURE.md for how to get this value from the
 * Azure Portal after creating your SQL Database.
 */
const sql = require('mssql');

let poolPromise = null;

function getPool() {
  if (!poolPromise) {
    const connectionString = process.env.AZURE_SQL_CONNECTION_STRING;
    if (!connectionString) {
      throw new Error(
        'AZURE_SQL_CONNECTION_STRING is not set. Either set DATA_MODE=local in .env ' +
        'to run without Azure SQL, or add your connection string to use it.'
      );
    }
    poolPromise = sql.connect(connectionString);
  }
  return poolPromise;
}

module.exports = { sql, getPool };
