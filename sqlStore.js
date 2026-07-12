/**
 * Azure SQL Database-backed datastore — used when DATA_MODE=azure.
 * Implements the same function signatures as localStore.js so routes
 * never need to know which one is active (see store.js).
 *
 * Table definitions: /backend/sql/schema.sql
 */
const { sql, getPool } = require('./db');

function mapExperienceRow(row) {
  return {
    id: row.ExperienceId,
    title: row.Title,
    region: row.Region,
    tags: row.Tags ? JSON.parse(row.Tags) : [],
    price: Number(row.Price),
    hostId: row.HostId,
    virtualTourUrl: row.VirtualTourUrl || null
  };
}

function mapHostRow(row) {
  return {
    id: row.HostId,
    name: row.Name,
    region: row.Region,
    bio: row.Bio,
    verified: !!row.Verified
  };
}

function mapBookingRow(row) {
  return {
    id: row.BookingId,
    userId: row.UserId,
    experienceId: row.ExperienceId,
    date: row.BookingDate,
    travelers: row.Travelers,
    status: row.Status,
    total: row.Total !== null ? Number(row.Total) : undefined,
    confirmationCode: row.ConfirmationCode || undefined,
    createdAt: row.CreatedAt
  };
}

function mapMessageRow(row) {
  return {
    id: row.MessageId,
    userId: row.UserId,
    hostId: row.HostId,
    from: row.SenderType,
    text: row.MessageText,
    sentAt: row.SentAt
  };
}

async function getExperiences({ region, tag } = {}) {
  const pool = await getPool();
  const request = pool.request();
  let query = 'SELECT * FROM Experiences WHERE 1=1';
  if (region) { query += ' AND Region = @region'; request.input('region', sql.NVarChar, region); }
  const result = await request.query(query);
  let rows = result.recordset.map(mapExperienceRow);
  if (tag) rows = rows.filter(e => e.tags.includes(tag));
  return rows;
}

async function getExperienceById(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM Experiences WHERE ExperienceId = @id');
  return result.recordset[0] ? mapExperienceRow(result.recordset[0]) : null;
}

async function getHosts() {
  const pool = await getPool();
  const result = await pool.request().query('SELECT * FROM Hosts');
  return result.recordset.map(mapHostRow);
}

async function getHostById(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM Hosts WHERE HostId = @id');
  return result.recordset[0] ? mapHostRow(result.recordset[0]) : null;
}

async function createHostApplication({ name, region, offer }) {
  const pool = await getPool();
  const result = await pool.request()
    .input('name', sql.NVarChar, name)
    .input('region', sql.NVarChar, region || 'Not specified')
    .input('bio', sql.NVarChar, offer)
    .query(`INSERT INTO Hosts (Name, Region, Bio, Verified)
            OUTPUT INSERTED.*
            VALUES (@name, @region, @bio, 0)`);
  return mapHostRow(result.recordset[0]);
}

async function getBookings() {
  const pool = await getPool();
  const result = await pool.request().query('SELECT * FROM Bookings');
  return result.recordset.map(mapBookingRow);
}

async function createBookingRecord({ userId, experienceId, date, travelers }) {
  const pool = await getPool();
  const result = await pool.request()
    .input('userId', sql.Int, userId)
    .input('experienceId', sql.Int, experienceId)
    .input('date', sql.Date, date)
    .input('travelers', sql.Int, travelers)
    .query(`INSERT INTO Bookings (UserId, ExperienceId, BookingDate, Travelers, Status)
            OUTPUT INSERTED.*
            VALUES (@userId, @experienceId, @date, @travelers, 'pending')`);
  return mapBookingRow(result.recordset[0]);
}

async function updateBookingResult(id, { status, total, confirmationCode }) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, id)
    .input('status', sql.NVarChar, status)
    .input('total', sql.Decimal(10, 2), total)
    .input('code', sql.NVarChar, confirmationCode)
    .query(`UPDATE Bookings SET Status=@status, Total=@total, ConfirmationCode=@code
            OUTPUT INSERTED.*
            WHERE BookingId=@id`);
  return mapBookingRow(result.recordset[0]);
}

async function getMessageThread(userId, hostId) {
  const pool = await getPool();
  const result = await pool.request()
    .input('userId', sql.Int, userId)
    .input('hostId', sql.Int, hostId)
    .query('SELECT * FROM Messages WHERE UserId=@userId AND HostId=@hostId ORDER BY SentAt ASC');
  return result.recordset.map(mapMessageRow);
}

async function createMessage({ userId, hostId, from, text }) {
  const pool = await getPool();
  const result = await pool.request()
    .input('userId', sql.Int, userId)
    .input('hostId', sql.Int, hostId)
    .input('from', sql.NVarChar, from)
    .input('text', sql.NVarChar, text)
    .query(`INSERT INTO Messages (UserId, HostId, SenderType, MessageText)
            OUTPUT INSERTED.*
            VALUES (@userId, @hostId, @from, @text)`);
  return mapMessageRow(result.recordset[0]);
}

module.exports = {
  getExperiences, getExperienceById,
  getHosts, getHostById, createHostApplication,
  getBookings, createBookingRecord, updateBookingResult,
  getMessageThread, createMessage
};
