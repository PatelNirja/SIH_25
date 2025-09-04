const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken, requireRole, requireVerified } = require('../middleware/auth');

const router = express.Router();

// Get all events
router.get('/', async (req, res) => {
  try {
    const { type, school_id, limit = 20, offset = 0 } = req.query;
    
    let query = `
      SELECT e.*, s.name as school_name, u.first_name, u.last_name as organizer_name
      FROM events e
      LEFT JOIN schools s ON e.school_id = s.id
      LEFT JOIN users u ON e.organizer_id = u.id
      WHERE e.is_active = true
    `;
    
    const values = [];
    let paramCount = 1;

    if (type) {
      query += ` AND e.type = $${paramCount}`;
      values.push(type);
      paramCount++;
    }

    if (school_id) {
      query += ` AND e.school_id = $${paramCount}`;
      values.push(school_id);
      paramCount++;
    }

    query += ` ORDER BY e.start_date ASC
               LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    values.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, values);
    
    res.json({
      events: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Failed to fetch events' });
  }
});

// Get event by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `SELECT e.*, s.name as school_name, u.first_name, u.last_name as organizer_name
       FROM events e
       LEFT JOIN schools s ON e.school_id = s.id
       LEFT JOIN users u ON e.organizer_id = u.id
       WHERE e.id = $1 AND e.is_active = true`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Get event participants
    const participantsResult = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.eco_points, ep.status, ep.joined_at
       FROM event_participants ep
       JOIN users u ON ep.user_id = u.id
       WHERE ep.event_id = $1
       ORDER BY ep.joined_at ASC`,
      [id]
    );

    const event = result.rows[0];
    event.participants = participantsResult.rows;

    res.json(event);
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Failed to fetch event' });
  }
});

// Create event
router.post('/', authenticateToken, requireVerified, [
  body('title').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('type').isIn(['campaign', 'competition', 'workshop', 'cleanup']),
  body('start_date').isISO8601(),
  body('end_date').isISO8601(),
  body('location').trim().notEmpty(),
  body('school_id').isUUID(),
  body('max_participants').optional().isInt({ min: 1 }),
  body('points_reward').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { 
      title, description, type, start_date, end_date, location, 
      school_id, max_participants, points_reward 
    } = req.body;
    const userId = req.user.id;

    // Validate dates
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    
    if (startDate >= endDate) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    if (startDate < new Date()) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }

    const result = await pool.query(
      `INSERT INTO events (title, description, type, start_date, end_date, location, 
                          organizer_id, school_id, max_participants, points_reward)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [title, description, type, start_date, end_date, location, 
       userId, school_id, max_participants, points_reward]
    );

    res.status(201).json({
      message: 'Event created successfully',
      event: result.rows[0]
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Failed to create event' });
  }
});

// Join event
router.post('/:id/join', authenticateToken, requireVerified, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if event exists and is active
    const eventResult = await pool.query(
      'SELECT * FROM events WHERE id = $1 AND is_active = true',
      [id]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const event = eventResult.rows[0];

    // Check if event has started
    if (new Date(event.start_date) > new Date()) {
      return res.status(400).json({ message: 'Event has not started yet' });
    }

    // Check if event has ended
    if (new Date(event.end_date) < new Date()) {
      return res.status(400).json({ message: 'Event has already ended' });
    }

    // Check if user is already participating
    const existingParticipationResult = await pool.query(
      'SELECT id FROM event_participants WHERE event_id = $1 AND user_id = $2',
      [id, userId]
    );

    if (existingParticipationResult.rows.length > 0) {
      return res.status(400).json({ message: 'You are already participating in this event' });
    }

    // Check if event is full
    if (event.max_participants && event.current_participants >= event.max_participants) {
      return res.status(400).json({ message: 'Event is full' });
    }

    // Join the event
    await pool.query(
      'INSERT INTO event_participants (event_id, user_id, status) VALUES ($1, $2, $3)',
      [id, userId, 'registered']
    );

    // Update participant count
    await pool.query(
      'UPDATE events SET current_participants = current_participants + 1 WHERE id = $1',
      [id]
    );

    res.json({ message: 'Successfully joined the event' });
  } catch (error) {
    console.error('Join event error:', error);
    res.status(500).json({ message: 'Failed to join event' });
  }
});

// Leave event
router.post('/:id/leave', authenticateToken, requireVerified, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if user is participating
    const participationResult = await pool.query(
      'SELECT id FROM event_participants WHERE event_id = $1 AND user_id = $2',
      [id, userId]
    );

    if (participationResult.rows.length === 0) {
      return res.status(400).json({ message: 'You are not participating in this event' });
    }

    // Leave the event
    await pool.query(
      'DELETE FROM event_participants WHERE event_id = $1 AND user_id = $2',
      [id, userId]
    );

    // Update participant count
    await pool.query(
      'UPDATE events SET current_participants = current_participants - 1 WHERE id = $1',
      [id]
    );

    res.json({ message: 'Successfully left the event' });
  } catch (error) {
    console.error('Leave event error:', error);
    res.status(500).json({ message: 'Failed to leave event' });
  }
});

// Get event participants
router.get('/:id/participants', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 50, offset = 0 } = req.query;
    
    const result = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.eco_points, ep.status, ep.joined_at
       FROM event_participants ep
       JOIN users u ON ep.user_id = u.id
       WHERE ep.event_id = $1
       ORDER BY ep.joined_at ASC
       LIMIT $2 OFFSET $3`,
      [id, parseInt(limit), parseInt(offset)]
    );
    
    res.json({
      participants: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get event participants error:', error);
    res.status(500).json({ message: 'Failed to fetch event participants' });
  }
});

// Update event (Organizer only)
router.put('/:id', authenticateToken, requireVerified, [
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('location').optional().trim().notEmpty(),
  body('max_participants').optional().isInt({ min: 1 }),
  body('points_reward').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const userId = req.user.id;

    // Check if user is the organizer of this event
    const eventResult = await pool.query(
      'SELECT organizer_id FROM events WHERE id = $1 AND is_active = true',
      [id]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (eventResult.rows[0].organizer_id !== userId) {
      return res.status(403).json({ message: 'Only event organizers can update the event' });
    }

    const updateFields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        updateFields.push(`${key} = $${paramCount}`);
        values.push(req.body[key]);
        paramCount++;
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    values.push(id);

    const result = await pool.query(
      `UPDATE events 
       SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    res.json({
      message: 'Event updated successfully',
      event: result.rows[0]
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Failed to update event' });
  }
});

module.exports = router;
