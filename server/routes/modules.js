const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken, requireRole, requireVerified } = require('../middleware/auth');

const router = express.Router();

// Get all learning modules
router.get('/', async (req, res) => {
  try {
    const { category, difficulty, limit = 20, offset = 0, search } = req.query;
    
    let query = `
      SELECT id, title, description, category, difficulty_level, 
             estimated_duration, points_reward, is_active, created_at
      FROM learning_modules 
      WHERE is_active = true
    `;
    
    const values = [];
    let paramCount = 1;

    if (category) {
      query += ` AND category = $${paramCount}`;
      values.push(category);
      paramCount++;
    }

    if (difficulty) {
      query += ` AND difficulty_level = $${paramCount}`;
      values.push(difficulty);
      paramCount++;
    }

    if (search) {
      query += ` AND (title ILIKE $${paramCount} OR description ILIKE $${paramCount})`;
      values.push(`%${search}%`);
      paramCount++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    values.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, values);
    
    res.json({
      modules: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get modules error:', error);
    res.status(500).json({ message: 'Failed to fetch modules' });
  }
});

// Get module by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'SELECT * FROM learning_modules WHERE id = $1 AND is_active = true',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Module not found' });
    }

    // Get quizzes for this module
    const quizzesResult = await pool.query(
      'SELECT * FROM quizzes WHERE module_id = $1 ORDER BY created_at',
      [id]
    );

    const module = result.rows[0];
    module.quizzes = quizzesResult.rows;

    res.json(module);
  } catch (error) {
    console.error('Get module error:', error);
    res.status(500).json({ message: 'Failed to fetch module' });
  }
});

// Complete a module
router.post('/:id/complete', authenticateToken, requireVerified, [
  body('score').isInt({ min: 0, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { score } = req.body;
    const userId = req.user.id;

    // Check if module exists
    const moduleResult = await pool.query(
      'SELECT * FROM learning_modules WHERE id = $1 AND is_active = true',
      [id]
    );

    if (moduleResult.rows.length === 0) {
      return res.status(404).json({ message: 'Module not found' });
    }

    const module = moduleResult.rows[0];

    // Check if already completed
    const existingResult = await pool.query(
      'SELECT id FROM user_progress WHERE user_id = $1 AND module_id = $2',
      [userId, id]
    );

    if (existingResult.rows.length > 0) {
      return res.status(400).json({ message: 'Module already completed' });
    }

    // Calculate points based on score
    const pointsEarned = Math.floor((score / 100) * module.points_reward);

    // Record completion
    await pool.query(
      `INSERT INTO user_progress (user_id, module_id, score, time_spent)
       VALUES ($1, $2, $3, $4)`,
      [userId, id, score, module.estimated_duration || 0]
    );

    // Award points
    await pool.query(
      `UPDATE users 
       SET eco_points = eco_points + $1, 
           level = calculate_user_level(eco_points + $1),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [pointsEarned, userId]
    );

    // Log activity
    await pool.query(
      `INSERT INTO activity_logs (user_id, activity_type, activity_data, points_earned)
       VALUES ($1, 'module_completed', $2, $3)`,
      [userId, { module_id: id, score, points_earned }, pointsEarned]
    );

    res.json({
      message: 'Module completed successfully',
      pointsEarned,
      score
    });
  } catch (error) {
    console.error('Complete module error:', error);
    res.status(500).json({ message: 'Failed to complete module' });
  }
});

// Create module (Admin/Teacher only)
router.post('/', authenticateToken, requireRole(['admin', 'teacher']), [
  body('title').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('content').trim().notEmpty(),
  body('category').trim().notEmpty(),
  body('difficulty_level').isIn(['beginner', 'intermediate', 'advanced']),
  body('estimated_duration').isInt({ min: 1 }),
  body('points_reward').isInt({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, content, category, difficulty_level, estimated_duration, points_reward } = req.body;

    const result = await pool.query(
      `INSERT INTO learning_modules (title, description, content, category, difficulty_level, 
                                    estimated_duration, points_reward, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [title, description, content, category, difficulty_level, estimated_duration, points_reward, req.user.id]
    );

    res.status(201).json({
      message: 'Module created successfully',
      module: result.rows[0]
    });
  } catch (error) {
    console.error('Create module error:', error);
    res.status(500).json({ message: 'Failed to create module' });
  }
});

// Update module (Admin/Teacher only)
router.put('/:id', authenticateToken, requireRole(['admin', 'teacher']), [
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('content').optional().trim().notEmpty(),
  body('category').optional().trim().notEmpty(),
  body('difficulty_level').optional().isIn(['beginner', 'intermediate', 'advanced']),
  body('estimated_duration').optional().isInt({ min: 1 }),
  body('points_reward').optional().isInt({ min: 1 })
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
      `UPDATE learning_modules 
       SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Module not found' });
    }

    res.json({
      message: 'Module updated successfully',
      module: result.rows[0]
    });
  } catch (error) {
    console.error('Update module error:', error);
    res.status(500).json({ message: 'Failed to update module' });
  }
});

// Delete module (Admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'UPDATE learning_modules SET is_active = false WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Module not found' });
    }

    res.json({ message: 'Module deleted successfully' });
  } catch (error) {
    console.error('Delete module error:', error);
    res.status(500).json({ message: 'Failed to delete module' });
  }
});

module.exports = router;
