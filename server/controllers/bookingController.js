const mongoose = require('mongoose');
const bookingModel = require('../models/bookingModel');

const VALID_TYPES = ['mess', 'restaurant'];
const VALID_MEALS = ['Breakfast', 'Lunch', 'Dinner'];
const VALID_STATUSES = ['confirmed', 'completed', 'cancelled'];
const NAME_PATTERN = /^[a-zA-Z\s.\-']{2,60}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isInteger = (v) => Number.isInteger(Number(v));

const isObjectId = (v) => mongoose.isValidObjectId(v);

const parseDate = (str) => {
  if (!DATE_PATTERN.test(str)) return null;
  const d = new Date(`${str}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const [y, m, day] = str.split('-').map(Number);
  return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day ? d : null;
};

const todayStr = () => new Date().toISOString().split('T')[0];

function validateBookingBody(body, { partial = false } = {}) {
  const errors = {};
  const data = {};

  if (body.booking_type !== undefined) {
    if (!VALID_TYPES.includes(body.booking_type)) {
      errors.booking_type = 'booking_type must be "mess" or "restaurant"';
    } else {
      data.booking_type = body.booking_type;
    }
  }

  if (body.hotel_name !== undefined) {
    if (typeof body.hotel_name !== 'string') {
      errors.hotel_name = 'Hotel name must be a string';
    } else {
      data.hotel_name = body.hotel_name.trim();
    }
  }

  if (body.meal_time !== undefined) {
    if (typeof body.meal_time !== 'string') {
      errors.meal_time = 'Invalid meal time';
    } else {
      data.meal_time = body.meal_time.trim();
    }
  }

  if (body.meal_type !== undefined) {
    if (!VALID_MEALS.includes(body.meal_type)) {
      errors.meal_type = 'meal_type must be Breakfast, Lunch or Dinner';
    } else {
      data.meal_type = body.meal_type;
    }
  }

  if (body.booking_date !== undefined) {
    const parsed = parseDate(body.booking_date);
    if (!parsed) {
      errors.booking_date = 'Invalid date, expected format YYYY-MM-DD';
    } else if (parsed.toISOString().split('T')[0] < todayStr()) {
      errors.booking_date = 'Booking date cannot be in the past';
    } else {
      data.booking_date = body.booking_date;
    }
  }

  if (body.persons !== undefined) {
    if (!isInteger(body.persons) || Number(body.persons) < 1 || Number(body.persons) > 20) {
      errors.persons = 'persons must be a whole number between 1 and 20';
    } else {
      data.persons = Number(body.persons);
    }
  }

  if (body.instructions !== undefined) {
    if (typeof body.instructions !== 'string' || body.instructions.length > 200) {
      errors.instructions = 'Instructions must be a string of at most 200 characters';
    } else {
      data.instructions = body.instructions.trim();
    }
  }

  if (body.status !== undefined) {
    if (!VALID_STATUSES.includes(body.status)) {
      errors.status = 'status must be confirmed, completed or cancelled';
    } else {
      data.status = body.status;
    }
  }

  if (!partial) {
    if (!data.booking_type) errors.booking_type = errors.booking_type || 'booking_type is required';
    if (!data.meal_type) errors.meal_type = errors.meal_type || 'meal_type is required';
    if (!data.booking_date) errors.booking_date = errors.booking_date || 'booking_date is required';
    if (!data.persons) errors.persons = errors.persons || 'persons is required';
  }

  return { errors, data };
}

// GET /api/bookings?meal_type=&booking_date=&status=&booking_type=&search=&limit=
exports.getBookings = async (req, res) => {
  try {
    const { meal_type, booking_date, status, booking_type, search, limit } = req.query;

    const filters = {};
    if (meal_type) {
      if (!VALID_MEALS.includes(meal_type)) {
        return res.status(400).json({ error: 'Invalid meal_type filter. Use Breakfast, Lunch or Dinner.' });
      }
      filters.meal_type = meal_type;
    }
    if (booking_date) {
      if (!parseDate(booking_date)) {
        return res.status(400).json({ error: 'Invalid booking_date filter. Use YYYY-MM-DD.' });
      }
      filters.booking_date = booking_date;
    }
    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid status filter. Use confirmed, completed or cancelled.' });
      }
      filters.status = status;
    }
    if (booking_type) {
      if (!VALID_TYPES.includes(booking_type)) {
        return res.status(400).json({ error: 'Invalid booking_type filter. Use mess or restaurant.' });
      }
      filters.booking_type = booking_type;
    }
    if (search) filters.search = String(search).trim();
    if (limit) {
      if (!isInteger(limit) || Number(limit) < 1 || Number(limit) > 100) {
        return res.status(400).json({ error: 'limit must be a number between 1 and 100' });
      }
      filters.limit = Number(limit);
    }

    const bookings = await bookingModel.getAllBookings(req.user.id, filters);
    res.json({ bookings, count: bookings.length });
  } catch (err) {
    console.error('getBookings error:', err.message);
    res.status(500).json({ error: 'Failed to fetch bookings. Please try again.' });
  }
};

// GET /api/bookings/:id
exports.getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isObjectId(id)) {
      return res.status(400).json({ error: 'Invalid booking ID' });
    }

    const booking = await bookingModel.getBookingById(req.user.id, id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json({ booking });
  } catch (err) {
    console.error('getBookingById error:', err.message);
    res.status(500).json({ error: 'Failed to fetch booking. Please try again.' });
  }
};

// POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const { errors, data } = validateBookingBody(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    if (data.booking_type === 'restaurant' && !data.hotel_name) {
      return res.status(400).json({ error: 'Hotel name is required for restaurant bookings' });
    }

    const duplicate = await bookingModel.findDuplicate(req.user.id, {
      booking_type: data.booking_type,
      meal_type: data.meal_type,
      booking_date: data.booking_date,
    });
    if (duplicate) {
      return res.status(409).json({
        error: `Duplicate booking: you already have a ${data.meal_type} booking on ${data.booking_date}`,
      });
    }

    const booking = await bookingModel.createBooking(req.user.id, {
      booking_type: data.booking_type,
      hotel_name: data.hotel_name || '',
      meal_time: data.meal_time || '',
      meal_type: data.meal_type,
      booking_date: data.booking_date,
      persons: data.persons,
      instructions: data.instructions || '',
    });

    res.status(201).json({ message: 'Booking created successfully', booking });
  } catch (err) {
    console.error('createBooking error:', err.message);
    res.status(500).json({ error: 'Failed to create booking. Please try again.' });
  }
};

// PUT /api/bookings/:id
exports.updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isObjectId(id)) {
      return res.status(400).json({ error: 'Invalid booking ID' });
    }

    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const { errors, data } = validateBookingBody(req.body, { partial: true });
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const current = await bookingModel.getBookingById(req.user.id, id);
    if (!current) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (data.booking_type === 'restaurant') {
      const hotel = data.hotel_name !== undefined ? data.hotel_name : current.hotel_name;
      if (!hotel) {
        return res.status(400).json({ error: 'Hotel name is required for restaurant bookings' });
      }
    }

    const duplicate = await bookingModel.findDuplicate(req.user.id, {
      booking_type: data.booking_type || current.booking_type,
      meal_type: data.meal_type || current.meal_type,
      booking_date: data.booking_date || current.booking_date,
      excludeId: id,
    });
    if (duplicate) {
      return res.status(409).json({
        error: `Duplicate booking: another ${data.meal_type || current.meal_type} booking already exists on ${
          data.booking_date || current.booking_date
        }`,
      });
    }

    const booking = await bookingModel.updateBooking(req.user.id, id, data);
    res.json({ message: 'Booking updated successfully', booking });
  } catch (err) {
    console.error('updateBooking error:', err.message);
    res.status(500).json({ error: 'Failed to update booking. Please try again.' });
  }
};

// DELETE /api/bookings/:id (cancels the booking)
exports.deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isObjectId(id)) {
      return res.status(400).json({ error: 'Invalid booking ID' });
    }

    const booking = await bookingModel.deleteBooking(req.user.id, id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (err) {
    console.error('deleteBooking error:', err.message);
    res.status(500).json({ error: 'Failed to cancel booking. Please try again.' });
  }
};

// GET /api/bookings/dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const { stats, weekly } = await bookingModel.getDashboardStats(req.user.id);
    res.json({ stats, weekly });
  } catch (err) {
    console.error('getDashboardStats error:', err.message);
    res.status(500).json({ error: 'Failed to load dashboard stats. Please try again.' });
  }
};
