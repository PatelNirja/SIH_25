const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken, requireRole, requireVerified } = require('../middleware/auth');

const router = express.Router();

// Get all eco-clubs
router.get('/', async (req, res) => {
  try {
    const { school_id, limit = 20, offset = 0 } = req.query;
    
    let query = `
      SELECT ec.*, s.name as school_name, u.first_name, u.last_name as leader_name,
             COUNT(cm.user_id) as member_count
      FROM eco_clubs ec
      LEFT JOIN schools s ON ec.school_id = s.id
      LEFT JOIN users u ON ec.leader_id = u.id
      LEFT JOIN club_memberships cm ON ec.id = cm.club_id
      WHERE ec.is_active = true
    `;
    
    const values = [];
    let paramCount = 1;

    if (school_id) {
      query += ` AND ec.school_id = $${paramCount}`;
      values.push(school_id);
      paramCount++;
    }

    query += ` GROUP BY ec.id, s.name, u.first_name, u.last_name
               ORDER BY ec.created_at DESC
               LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    values.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, values);
    
    res.json({
      clubs: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get clubs error:', error);
    res.status(500).json({ message: 'Failed to fetch clubs' });
  }
});

// Get club by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `SELECT ec.*, s.name as school_name, u.first_name, u.last_name as leader_name
       FROM eco_clubs ec
       LEFT JOIN schools s ON ec.school_id = s.id
       LEFT JOIN users u ON ec.leader_id = u.id
       WHERE ec.id = $1 AND ec.is_active = true`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Club not found' });
    }

    // Get club members
    const membersResult = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.eco_points, u.level, 
              cm.role, cm.joined_at
       FROM club_memberships cm
       JOIN users u ON cm.user_id = u.id
       WHERE cm.club_id = $1
       ORDER BY cm.role DESC, cm.joined_at ASC`,
      [id]
    );

    const club = result.rows[0];
    club.members = membersResult.rows;

    res.json(club);
  } catch (error) {
    console.error('Get club error:', error);
    res.status(500).json({ message: 'Failed to fetch club' });
  }
});

// Create eco-club
router.post('/', authenticateToken, requireVerified, [
  body('name').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('school_id').isUUID()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, school_id } = req.body;
    const userId = req.user.id;

    // Check if user is already a leader of another club
    const existingClubResult = await pool.query(
      'SELECT id FROM eco_clubs WHERE leader_id = $1 AND is_active = true',
      [userId]
    );

    if (existingClubResult.rows.length > 0) {
      return res.status(400).json({ message: 'You can only lead one club at a time' });
    }

    // Create the club
    const result = await pool.query(
      `INSERT INTO eco_clubs (name, description, school_id, leader_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, description, school_id, userId]
    );

    const club = result.rows[0];

    // Add creator as leader
    await pool.query(
      'INSERT INTO club_memberships (club_id, user_id, role) VALUES ($1, $2, $3)',
      [club.id, userId, 'leader']
    );

    res.status(201).json({
      message: 'Club created successfully',
      club
    });
  } catch (error) {
    console.error('Create club error:', error);
    res.status(500).json({ message: 'Failed to create club' });
  }
});

// Join eco-club
router.post('/:id/join', authenticateToken, requireVerified, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if club exists
    const clubResult = await pool.query(
      'SELECT * FROM eco_clubs WHERE id = $1 AND is_active = true',
      [id]
    );

    if (clubResult.rows.length === 0) {
      return res.status(404).json({ message: 'Club not found' });
    }

    // Check if user is already a member
    const existingMembershipResult = await pool.query(
      'SELECT id FROM club_memberships WHERE club_id = $1 AND user_id = $2',
      [id, userId]
    );

    if (existingMembershipResult.rows.length > 0) {
      return res.status(400).json({ message: 'You are already a member of this club' });
    }

    // Join the club
    await pool.query(
      'INSERT INTO club_memberships (club_id, user_id, role) VALUES ($1, $2, $3)',
      [id, userId, 'member']
    );

    // Update member count
    await pool.query(
      'UPDATE eco_clubs SET member_count = member_count + 1 WHERE id = $1',
      [id]
    );

    res.json({ message: 'Successfully joined the club' });
  } catch (error) {
    console.error('Join club error:', error);
    res.status(500).json({ message: 'Failed to join club' });
  }
});

// Leave eco-club
router.post('/:id/leave', authenticateToken, requireVerified, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if user is a member
    const membershipResult = await pool.query(
      'SELECT role FROM club_memberships WHERE club_id = $1 AND user_id = $2',
      [id, userId]
    );

    if (membershipResult.rows.length === 0) {
      return res.status(400).json({ message: 'You are not a member of this club' });
    }

    const membership = membershipResult.rows[0];

    // If user is the leader, they can't leave (must transfer leadership first)
    if (membership.role === 'leader') {
      return res.status(400).json({ message: 'Club leaders cannot leave. Transfer leadership first.' });
    }

    // Leave the club
    await pool.query(
      'DELETE FROM club_memberships WHERE club_id = $1 AND user_id = $2',
      [id, userId]
    );

    // Update member count
    await pool.query(
      'UPDATE eco_clubs SET member_count = member_count - 1 WHERE id = $1',
      [id]
    );

    res.json({ message: 'Successfully left the club' });
  } catch (error) {
    console.error('Leave club error:', error);
    res.status(500).json({ message: 'Failed to leave club' });
  }
});

// Get club members
router.get('/:id/members', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 50, offset = 0 } = req.query;
    
    const result = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.eco_points, u.level, 
              cm.role, cm.joined_at
       FROM club_memberships cm
       JOIN users u ON cm.user_id = u.id
       WHERE cm.club_id = $1
       ORDER BY cm.role DESC, u.eco_points DESC
       LIMIT $2 OFFSET $3`,
      [id, parseInt(limit), parseInt(offset)]
    );
    
    res.json({
      members: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get club members error:', error);
    res.status(500).json({ message: 'Failed to fetch club members' });
  }
});

// Update club (Leader only)
router.put('/:id', authenticateToken, requireVerified, [
  body('name').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const userId = req.user.id;

    // Check if user is the leader of this club
    const clubResult = await pool.query(
      'SELECT leader_id FROM eco_clubs WHERE id = $1 AND is_active = true',
      [id]
    );

    if (clubResult.rows.length === 0) {
      return res.status(404).json({ message: 'Club not found' });
    }

    if (clubResult.rows[0].leader_id !== userId) {
      return res.status(403).json({ message: 'Only club leaders can update the club' });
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
      `UPDATE eco_clubs 
       SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    res.json({
      message: 'Club updated successfully',
      club: result.rows[0]
    });
  } catch (error) {
    console.error('Update club error:', error);
    res.status(500).json({ message: 'Failed to update club' });
  }
});

module.exports = router;
