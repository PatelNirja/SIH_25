const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken, requireRole, requireVerified } = require('../middleware/auth');

const router = express.Router();

// Get all active challenges
router.get('/', async (req, res) => {
  try {
    const { category, difficulty, limit = 20, offset = 0 } = req.query;
    
    let query = `
      SELECT id, title, description, category, difficulty, points_reward, 
             co2_saved, duration_days, requires_verification, verification_type,
             created_at
      FROM eco_challenges 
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
      query += ` AND difficulty = $${paramCount}`;
      values.push(difficulty);
      paramCount++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    values.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, values);
    
    res.json({
      challenges: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get challenges error:', error);
    res.status(500).json({ message: 'Failed to fetch challenges' });
  }
});

// Get challenge by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'SELECT * FROM eco_challenges WHERE id = $1 AND is_active = true',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get challenge error:', error);
    res.status(500).json({ message: 'Failed to fetch challenge' });
  }
});

// Start a challenge
router.post('/:id/start', authenticateToken, requireVerified, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if challenge exists and is active
    const challengeResult = await pool.query(
      'SELECT * FROM eco_challenges WHERE id = $1 AND is_active = true',
      [id]
    );

    if (challengeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    const challenge = challengeResult.rows[0];

    // Check if user already started this challenge
    const existingResult = await pool.query(
      'SELECT id, status FROM user_challenges WHERE user_id = $1 AND challenge_id = $2',
      [userId, id]
    );

    if (existingResult.rows.length > 0) {
      return res.status(400).json({ 
        message: 'Challenge already started',
        status: existingResult.rows[0].status
      });
    }

    // Start the challenge
    const result = await pool.query(
      `INSERT INTO user_challenges (user_id, challenge_id, status, submitted_at)
       VALUES ($1, $2, 'pending', CURRENT_TIMESTAMP)
       RETURNING *`,
      [userId, id]
    );

    res.status(201).json({
      message: 'Challenge started successfully',
      userChallenge: result.rows[0]
    });
  } catch (error) {
    console.error('Start challenge error:', error);
    res.status(500).json({ message: 'Failed to start challenge' });
  }
});

// Submit challenge completion
router.post('/:id/submit', authenticateToken, requireVerified, [
  body('verificationData').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { verificationData } = req.body;
    const userId = req.user.id;

    // Check if user has started this challenge
    const userChallengeResult = await pool.query(
      `SELECT uc.*, ec.requires_verification, ec.verification_type, ec.points_reward, ec.co2_saved
       FROM user_challenges uc
       JOIN eco_challenges ec ON uc.challenge_id = ec.id
       WHERE uc.user_id = $1 AND uc.challenge_id = $2`,
      [userId, id]
    );

    if (userChallengeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Challenge not started' });
    }

    const userChallenge = userChallengeResult.rows[0];

    if (userChallenge.status !== 'pending') {
      return res.status(400).json({ message: 'Challenge already submitted' });
    }

    // Update challenge status
    const updateResult = await pool.query(
      `UPDATE user_challenges 
       SET status = 'completed', verification_data = $1, submitted_at = CURRENT_TIMESTAMP
       WHERE user_id = $2 AND challenge_id = $3
       RETURNING *`,
      [verificationData || null, userId, id]
    );

    // If verification is not required, award points immediately
    if (!userChallenge.requires_verification) {
      await awardChallengePoints(userId, userChallenge.points_reward, userChallenge.co2_saved);
      
      await pool.query(
        'UPDATE user_challenges SET points_earned = $1, status = $2 WHERE user_id = $3 AND challenge_id = $4',
        [userChallenge.points_reward, 'verified', userId, id]
      );
    }

    res.json({
      message: 'Challenge submitted successfully',
      requiresVerification: userChallenge.requires_verification,
      userChallenge: updateResult.rows[0]
    });
  } catch (error) {
    console.error('Submit challenge error:', error);
    res.status(500).json({ message: 'Failed to submit challenge' });
  }
});

// Get user's challenges
router.get('/user/my-challenges', authenticateToken, async (req, res) => {
  try {
    const { status, limit = 20, offset = 0 } = req.query;
    const userId = req.user.id;

    let query = `
      SELECT uc.*, ec.title, ec.description, ec.category, ec.difficulty, 
             ec.points_reward, ec.co2_saved, ec.duration_days
      FROM user_challenges uc
      JOIN eco_challenges ec ON uc.challenge_id = ec.id
      WHERE uc.user_id = $1
    `;
    
    const values = [userId];
    let paramCount = 2;

    if (status) {
      query += ` AND uc.status = $${paramCount}`;
      values.push(status);
      paramCount++;
    }

    query += ` ORDER BY uc.submitted_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    values.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, values);

    res.json({
      challenges: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get user challenges error:', error);
    res.status(500).json({ message: 'Failed to fetch user challenges' });
  }
});

// Verify challenge (Admin/Teacher only)
router.post('/:id/verify', authenticateToken, requireRole(['admin', 'teacher']), [
  body('approved').isBoolean(),
  body('feedback').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { approved, feedback } = req.body;
    const verifierId = req.user.id;

    // Get user challenge details
    const userChallengeResult = await pool.query(
      `SELECT uc.*, ec.points_reward, ec.co2_saved, u.eco_points, u.total_co2_saved
       FROM user_challenges uc
       JOIN eco_challenges ec ON uc.challenge_id = ec.id
       JOIN users u ON uc.user_id = u.id
       WHERE uc.id = $1 AND uc.status = 'completed'`,
      [id]
    );

    if (userChallengeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Challenge submission not found' });
    }

    const userChallenge = userChallengeResult.rows[0];
    const newStatus = approved ? 'verified' : 'rejected';
    const pointsEarned = approved ? userChallenge.points_reward : 0;

    // Update challenge status
    await pool.query(
      `UPDATE user_challenges 
       SET status = $1, points_earned = $2, verified_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [newStatus, pointsEarned, id]
    );

    // Award points if approved
    if (approved) {
      await awardChallengePoints(
        userChallenge.user_id, 
        userChallenge.points_reward, 
        userChallenge.co2_saved
      );
    }

    res.json({
      message: `Challenge ${approved ? 'verified' : 'rejected'} successfully`,
      pointsEarned
    });
  } catch (error) {
    console.error('Verify challenge error:', error);
    res.status(500).json({ message: 'Failed to verify challenge' });
  }
});

// Helper function to award challenge points
async function awardChallengePoints(userId, points, co2Saved) {
  try {
    // Update user points and CO2 saved
    await pool.query(
      `UPDATE users 
       SET eco_points = eco_points + $1, 
           total_co2_saved = total_co2_saved + $2,
           level = calculate_user_level(eco_points + $1),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [points, co2Saved || 0, userId]
    );

    // Log activity
    await pool.query(
      `INSERT INTO activity_logs (user_id, activity_type, activity_data, points_earned)
       VALUES ($1, 'challenge_completed', $2, $3)`,
      [userId, { points, co2Saved }, points]
    );

    // Update leaderboard
    await updateLeaderboard(userId);
  } catch (error) {
    console.error('Award points error:', error);
    throw error;
  }
}

// Helper function to update leaderboard
async function updateLeaderboard(userId) {
  try {
    // Get user's current points
    const userResult = await pool.query(
      'SELECT eco_points, school_id FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) return;

    const { eco_points, school_id } = userResult.rows[0];

    // Update or insert leaderboard entry
    await pool.query(
      `INSERT INTO leaderboards (user_id, school_id, total_points, period)
       VALUES ($1, $2, $3, 'all_time')
       ON CONFLICT (user_id, period) 
       DO UPDATE SET total_points = $3, updated_at = CURRENT_TIMESTAMP`,
      [userId, school_id, eco_points]
    );
  } catch (error) {
    console.error('Update leaderboard error:', error);
  }
}

module.exports = router;
