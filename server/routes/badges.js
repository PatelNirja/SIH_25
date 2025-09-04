const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all badges
router.get('/', async (req, res) => {
  try {
    const { category, limit = 20, offset = 0 } = req.query;
    
    let query = `
      SELECT id, name, description, icon_url, category, points_reward, is_active, created_at
      FROM badges 
      WHERE is_active = true
    `;
    
    const values = [];
    let paramCount = 1;

    if (category) {
      query += ` AND category = $${paramCount}`;
      values.push(category);
      paramCount++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    values.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, values);
    
    res.json({
      badges: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({ message: 'Failed to fetch badges' });
  }
});

// Get badge by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'SELECT * FROM badges WHERE id = $1 AND is_active = true',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Badge not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get badge error:', error);
    res.status(500).json({ message: 'Failed to fetch badge' });
  }
});

// Get user badges
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const result = await pool.query(
      `SELECT ub.*, b.name, b.description, b.icon_url, b.category, b.points_reward
       FROM user_badges ub
       JOIN badges b ON ub.badge_id = b.id
       WHERE ub.user_id = $1 AND b.is_active = true
       ORDER BY ub.earned_at DESC`,
      [userId]
    );

    res.json({
      badges: result.rows
    });
  } catch (error) {
    console.error('Get user badges error:', error);
    res.status(500).json({ message: 'Failed to fetch user badges' });
  }
});

// Create badge (Admin only)
router.post('/', authenticateToken, requireRole(['admin']), [
  body('name').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('category').trim().notEmpty(),
  body('criteria').isObject(),
  body('points_reward').isInt({ min: 0 }),
  body('icon_url').optional().isURL()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description, category, criteria, points_reward, icon_url } = req.body;

    const result = await pool.query(
      `INSERT INTO badges (name, description, category, criteria, points_reward, icon_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, description, category, criteria, points_reward, icon_url]
    );

    res.status(201).json({
      message: 'Badge created successfully',
      badge: result.rows[0]
    });
  } catch (error) {
    console.error('Create badge error:', error);
    res.status(500).json({ message: 'Failed to create badge' });
  }
});

// Update badge (Admin only)
router.put('/:id', authenticateToken, requireRole(['admin']), [
  body('name').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('category').optional().trim().notEmpty(),
  body('criteria').optional().isObject(),
  body('points_reward').optional().isInt({ min: 0 }),
  body('icon_url').optional().isURL()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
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
      `UPDATE badges 
       SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Badge not found' });
    }

    res.json({
      message: 'Badge updated successfully',
      badge: result.rows[0]
    });
  } catch (error) {
    console.error('Update badge error:', error);
    res.status(500).json({ message: 'Failed to update badge' });
  }
});

// Delete badge (Admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'UPDATE badges SET is_active = false WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Badge not found' });
    }

    res.json({ message: 'Badge deleted successfully' });
  } catch (error) {
    console.error('Delete badge error:', error);
    res.status(500).json({ message: 'Failed to delete badge' });
  }
});

// Award badge to user (Admin only)
router.post('/:id/award', authenticateToken, requireRole(['admin']), [
  body('user_id').isUUID()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { user_id } = req.body;

    // Check if badge exists
    const badgeResult = await pool.query(
      'SELECT * FROM badges WHERE id = $1 AND is_active = true',
      [id]
    );

    if (badgeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Badge not found' });
    }

    const badge = badgeResult.rows[0];

    // Check if user already has this badge
    const existingResult = await pool.query(
      'SELECT id FROM user_badges WHERE user_id = $1 AND badge_id = $2',
      [user_id, id]
    );

    if (existingResult.rows.length > 0) {
      return res.status(400).json({ message: 'User already has this badge' });
    }

    // Award the badge
    await pool.query(
      'INSERT INTO user_badges (user_id, badge_id) VALUES ($1, $2)',
      [user_id, id]
    );

    // Award points if badge has points
    if (badge.points_reward > 0) {
      await pool.query(
        `UPDATE users 
         SET eco_points = eco_points + $1, 
             level = calculate_user_level(eco_points + $1),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [badge.points_reward, user_id]
      );
    }

    res.json({
      message: 'Badge awarded successfully',
      pointsAwarded: badge.points_reward
    });
  } catch (error) {
    console.error('Award badge error:', error);
    res.status(500).json({ message: 'Failed to award badge' });
  }
});

module.exports = router;
