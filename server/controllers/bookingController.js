const db = require('../config/database');

exports.createBooking = (req, res) => {
  const { meal_type, booking_date, persons, instructions } = req.body;
  const userId = req.user.id;

  if (!meal_type || !booking_date || !persons) {
    return res.status(400).json({ error: 'Meal type, date, and persons are required' });
  }

  if (!['Breakfast', 'Lunch', 'Dinner'].includes(meal_type)) {
    return res.status(400).json({ error: 'Invalid meal type' });
  }

  if (persons < 1) {
    return res.status(400).json({ error: 'At least 1 person required' });
  }

  db.run(
    'INSERT INTO bookings (user_id, meal_type, booking_date, persons, instructions) VALUES (?, ?, ?, ?, ?)',
    [userId, meal_type, booking_date, persons, instructions || ''],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to create booking' });

      res.status(201).json({
        message: 'Booking created successfully',
        booking: {
          id: this.lastID,
          user_id: userId,
          meal_type,
          booking_date,
          persons,
          instructions: instructions || '',
          status: 'confirmed',
        },
      });
    }
  );
};

exports.getBookings = (req, res) => {
  const userId = req.user.id;

  db.all(
    'SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ bookings: rows });
    }
  );
};

exports.getBookingById = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  db.get('SELECT * FROM bookings WHERE id = ? AND user_id = ?', [id, userId], (err, row) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!row) return res.status(404).json({ error: 'Booking not found' });

    res.json({ booking: row });
  });
};

exports.updateBooking = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { meal_type, booking_date, persons, instructions } = req.body;

  if (!meal_type && !booking_date && !persons && instructions === undefined) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  db.get('SELECT * FROM bookings WHERE id = ? AND user_id = ?', [id, userId], (err, row) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!row) return res.status(404).json({ error: 'Booking not found' });

    const updatedMeal = meal_type || row.meal_type;
    const updatedDate = booking_date || row.booking_date;
    const updatedPersons = persons || row.persons;
    const updatedInstructions = instructions !== undefined ? instructions : row.instructions;

    if (updatedMeal && !['Breakfast', 'Lunch', 'Dinner'].includes(updatedMeal)) {
      return res.status(400).json({ error: 'Invalid meal type' });
    }

    db.run(
      'UPDATE bookings SET meal_type = ?, booking_date = ?, persons = ?, instructions = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
      [updatedMeal, updatedDate, updatedPersons, updatedInstructions, id, userId],
      function (err) {
        if (err) return res.status(500).json({ error: 'Failed to update booking' });

        db.get('SELECT * FROM bookings WHERE id = ?', [id], (err, updated) => {
          if (err) return res.status(500).json({ error: 'Database error' });
          res.json({ message: 'Booking updated successfully', booking: updated });
        });
      }
    );
  });
};

exports.deleteBooking = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  db.get('SELECT * FROM bookings WHERE id = ? AND user_id = ?', [id, userId], (err, row) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!row) return res.status(404).json({ error: 'Booking not found' });

    db.run("UPDATE bookings SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?", [id, userId], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to cancel booking' });
      res.json({ message: 'Booking cancelled successfully' });
    });
  });
};

exports.getDashboardStats = (req, res) => {
  const userId = req.user.id;

  db.all('SELECT status FROM bookings WHERE user_id = ?', [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });

    const total = rows.length;
    const upcoming = rows.filter((b) => b.status === 'confirmed').length;
    const completed = rows.filter((b) => b.status === 'completed').length;
    const cancelled = rows.filter((b) => b.status === 'cancelled').length;

    res.json({ stats: { total, upcoming, completed, cancelled } });
  });
};
