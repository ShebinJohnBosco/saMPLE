const mongoose = require('../database/database');
const Booking = require('./Booking');
const User = require('./User');

// ---------- Pricing (server-side source of truth) ----------
// Client prices must match these; the client can never submit its own price.
const MESS_PRICES = { Breakfast: 50, Lunch: 100, Dinner: 80 };

const RESTAURANT_PRICES = {
  'Spice Garden': { Breakfast: 150, Lunch: 240, Dinner: 290 },
  'Royal Biryani House': { Breakfast: 160, Lunch: 280, Dinner: 310 },
  'Taj Mahal Dine': { Breakfast: 180, Lunch: 260, Dinner: 340 },
  'Green Bowl Cafe': { Breakfast: 140, Lunch: 220, Dinner: 250 },
  'Pizza Junction': { Breakfast: 190, Lunch: 250, Dinner: 300 },
  'South Sagar': { Breakfast: 120, Lunch: 200, Dinner: 230 },
  'Golden Dragon': { Breakfast: 170, Lunch: 260, Dinner: 290 },
  'Fresh Kitchen': { Breakfast: 130, Lunch: 210, Dinner: 240 },
};

const DEFAULT_RESTAURANT_PRICES = { Breakfast: 150, Lunch: 250, Dinner: 300 };

function getPricePerPerson(bookingType, hotelName, mealType) {
  if (bookingType === 'restaurant') {
    const prices = RESTAURANT_PRICES[hotelName] || DEFAULT_RESTAURANT_PRICES;
    return prices[mealType] || 0;
  }
  return MESS_PRICES[mealType] || 0;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getPopulatedBookings(query) {
  return query
    .populate('user', 'name email phone')
    .sort({ created_at: -1 })
    .exec();
}

// ---------- Bookings ----------
// Fetch all bookings for a user with optional server-side filters.
// Filters (query params): meal_type, booking_date, status, booking_type, search, limit
async function getAllBookings(userId, filters = {}) {
  const query = { user: userId };

  if (filters.meal_type) query.meal_type = filters.meal_type;
  if (filters.booking_date) query.booking_date = filters.booking_date;
  if (filters.status) query.status = filters.status;
  if (filters.booking_type) query.booking_type = filters.booking_type;
  if (filters.search) {
    const raw = String(filters.search);
    const safe = escapeRegExp(raw);
    const regex = new RegExp(safe, 'i');

    const matchingUsers = await User.find({
      $or: [{ name: regex }, { email: regex }, { phone: regex }],
    }).select('_id');
    const userIds = matchingUsers.map((u) => u._id);
    if (mongoose.isValidObjectId(raw)) userIds.push(raw);

    query.$or = [
      { hotel_name: regex },
      { meal_type: regex },
      { meal_time: regex },
      { booking_date: regex },
      { user: { $in: userIds } },
    ];
  }

  let q = Booking.find(query);
  if (filters.limit) q = q.limit(Number(filters.limit));
  return getPopulatedBookings(q);
}

async function getBookingById(userId, id) {
  return getPopulatedBookings(
    Booking.findOne({ _id: id, user: userId }).populate('user', 'name email phone')
  );
}

// Check for a duplicate active booking (same meal, date, type) by the same user.
async function findDuplicate(userId, { booking_type, meal_type, booking_date, excludeId }) {
  const query = {
    user: userId,
    booking_type,
    meal_type,
    booking_date,
    status: { $ne: 'cancelled' },
  };
  if (excludeId) query._id = { $ne: excludeId };
  return Booking.findOne(query);
}

async function createBooking(userId, data) {
  const {
    booking_type,
    hotel_name,
    meal_time,
    meal_type,
    booking_date,
    persons,
    instructions,
  } = data;
  const price = getPricePerPerson(booking_type, hotel_name, meal_type);
  const total_amount = price * persons;

  const booking = await Booking.create({
    user: userId,
    booking_type,
    hotel_name,
    meal_time,
    meal_type,
    booking_date,
    persons,
    price,
    total_amount,
    instructions,
  });

  return getBookingById(userId, booking._id);
}

async function updateBooking(userId, id, data) {
  const current = await Booking.findOne({ _id: id, user: userId });
  if (!current) return null;

  if (data.booking_type) current.booking_type = data.booking_type;
  if (data.hotel_name !== undefined) current.hotel_name = data.hotel_name;
  if (data.meal_time !== undefined) current.meal_time = data.meal_time;
  if (data.meal_type) current.meal_type = data.meal_type;
  if (data.booking_date) current.booking_date = data.booking_date;
  if (data.persons) current.persons = data.persons;
  if (data.instructions !== undefined) current.instructions = data.instructions;
  if (data.status) current.status = data.status;

  current.price = getPricePerPerson(current.booking_type, current.hotel_name, current.meal_type);
  current.total_amount = current.price * current.persons;

  await current.save();
  return getBookingById(userId, current._id);
}

async function deleteBooking(userId, id) {
  const current = await Booking.findOne({ _id: id, user: userId });
  if (!current) return null;

  current.status = 'cancelled';
  await current.save();
  return getBookingById(userId, current._id);
}

async function getDashboardStats(userId) {
  const rows = await Booking.find({ user: userId }).select('status booking_type booking_date');

  const stats = {
    total: rows.length,
    upcoming: rows.filter((b) => b.status === 'confirmed').length,
    completed: rows.filter((b) => b.status === 'completed').length,
    cancelled: rows.filter((b) => b.status === 'cancelled').length,
    mess: rows.filter((b) => b.booking_type !== 'restaurant').length,
    restaurant: rows.filter((b) => b.booking_type === 'restaurant').length,
  };

  const weekly = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    weekly.push({
      date: key,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      count: 0,
    });
  }
  rows.forEach((b) => {
    const day = weekly.find((w) => w.date === b.booking_date);
    if (day) day.count += 1;
  });

  return { stats, weekly };
}

module.exports = {
  MESS_PRICES,
  RESTAURANT_PRICES,
  getPricePerPerson,
  getAllBookings,
  getBookingById,
  findDuplicate,
  createBooking,
  updateBooking,
  deleteBooking,
  getDashboardStats,
};
