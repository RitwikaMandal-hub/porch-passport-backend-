/**
 * Local JSON-file datastore — used when DATA_MODE=local (the default).
 * Every function returns a Promise so route handlers can `await` it the
 * same way whether they're talking to this file store or to Azure SQL
 * (see sqlStore.js) — only the DATA_MODE env var decides which one loads.
 */
const fs = require('fs');
const path = require('path');

function filePath(name) {
  return path.join(__dirname, `${name}.json`);
}
function read(name) {
  return JSON.parse(fs.readFileSync(filePath(name), 'utf-8'));
}
function write(name, data) {
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2));
}
function nextId(list) {
  return list.length ? Math.max(...list.map(x => x.id)) + 1 : 1;
}

async function getExperiences({ region, tag } = {}) {
  let list = read('experiences');
  if (region) list = list.filter(e => e.region === region);
  if (tag) list = list.filter(e => e.tags.includes(tag));
  return list;
}

async function getExperienceById(id) {
  return read('experiences').find(e => e.id === Number(id)) || null;
}

async function getHosts() {
  return read('hosts');
}

async function getHostById(id) {
  return read('hosts').find(h => h.id === Number(id)) || null;
}

async function createHostApplication({ name, region, offer }) {
  const hosts = read('hosts');
  const newHost = {
    id: nextId(hosts),
    name,
    region: region || 'Not specified',
    bio: offer,
    verified: false
  };
  hosts.push(newHost);
  write('hosts', hosts);
  return newHost;
}

async function getBookings() {
  return read('bookings');
}

async function createBookingRecord({ userId, experienceId, date, travelers }) {
  const bookings = read('bookings');
  const booking = {
    id: nextId(bookings),
    userId, experienceId, date, travelers,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  bookings.push(booking);
  write('bookings', bookings);
  return booking;
}

async function updateBookingResult(id, { status, total, confirmationCode }) {
  const bookings = read('bookings');
  const updated = bookings.map(b => b.id === id ? { ...b, status, total, confirmationCode } : b);
  write('bookings', updated);
  return updated.find(b => b.id === id);
}

async function getMessageThread(userId, hostId) {
  return read('messages').filter(
    m => String(m.userId) === String(userId) && String(m.hostId) === String(hostId)
  );
}

async function createMessage({ userId, hostId, from, text }) {
  const messages = read('messages');
  const message = { id: nextId(messages), userId, hostId, from, text, sentAt: new Date().toISOString() };
  messages.push(message);
  write('messages', messages);
  return message;
}

module.exports = {
  getExperiences, getExperienceById,
  getHosts, getHostById, createHostApplication,
  getBookings, createBookingRecord, updateBookingResult,
  getMessageThread, createMessage
};
