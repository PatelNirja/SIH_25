const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get leaderboard
router.get('/', async (req, res) => {
  try {
    const { period = 'all_time', type = 'individual', limit = 50, offset = 0 } = req.query;
    
    let query;
    const values = [];
    let paramCount = 1;

    if (type === 'individual') {
      query = `
        SELECT u.id, u.first_name, u.last_name, u.eco_points as total_points, 
               u.total_co2_saved, u.level, s.name as school_name, s.city, s.state
        FROM users u
        LEFT JOIN schools s ON u.school_id = s.id
        WHERE u.role = 'student' AND u.is_verified = true
        ORDER BY u.eco_points DESC, u.total_co2_saved DESC
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `;
      values.push(parseInt(limit), parseInt(offset));
    } else {
      query = `
        SELECT s.id, s.name as school_name, s.city, s.state, s.country,
               COUNT(u.id) as student_count,
               COALESCE(SUM(u.eco_points), 0) as total_points,
               COALESCE(SUM(u.total_co2_saved), 0) as total_co2_saved
        FROM schools s
        LEFT JOIN users u ON s.id = u.school_id AND u.role = 'student' AND u.is_verified = true
        GROUP BY s.id, s.name, s.city, s.state, s.country
        ORDER BY total_points DESC, total_co2_saved DESC
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `;
      values.push(parseInt(limit), parseInt(offset));
    }

    const result = await pool.query(query, values);
    
    res.json({
      leaderboard: result.rows,
      period,
      type,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: 'Failed to fetch leaderboard' });
  }
});

// Get school leaderboard
router.get('/school/:schoolId', async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { limit = 50, offset = 0 } = req.query;
    
    const result = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.eco_points as total_points, 
              u.total_co2_saved, u.level, u.grade
       FROM users u
       WHERE u.school_id = $1 AND u.role = 'student' AND u.is_verified = true
       ORDER BY u.eco_points DESC, u.total_co2_saved DESC
       LIMIT $2 OFFSET $3`,
      [schoolId, parseInt(limit), parseInt(offset)]
    );
    
    res.json({
      leaderboard: result.rows,
      schoolId,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get school leaderboard error:', error);
    res.status(500).json({ message: 'Failed to fetch school leaderboard' });
  }
});

// Get user rank
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get user's current stats
    const userResult = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.eco_points, u.total_co2_saved, 
              u.school_id, s.name as school_name
       FROM users u
       LEFT JOIN schools s ON u.school_id = s.id
       WHERE u.id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = userResult.rows[0];

    // Get user's rank among all students
    const rankResult = await pool.query(
      `SELECT COUNT(*) + 1 as rank
       FROM users
       WHERE role = 'student' AND is_verified = true 
       AND (eco_points > $1 OR (eco_points = $1 AND total_co2_saved > $2))`,
      [user.eco_points, user.total_co2_saved]
    );

    // Get user's rank in their school
    let schoolRank = null;
    if (user.school_id) {
      const schoolRankResult = await pool.query(
        `SELECT COUNT(*) + 1 as rank
         FROM users
         WHERE school_id = $1 AND role = 'student' AND is_verified = true 
         AND (eco_points > $2 OR (eco_points = $2 AND total_co2_saved > $3))`,
        [user.school_id, user.eco_points, user.total_co2_saved]
      );
      schoolRank = parseInt(schoolRankResult.rows[0].rank);
    }

    res.json({
      user: {
        id: user.id,
        name: `${user.first_name} ${user.last_name}`,
        school: user.school_name,
        points: user.eco_points,
        co2Saved: user.total_co2_saved
      },
      globalRank: parseInt(rankResult.rows[0].rank),
      schoolRank
    });
  } catch (error) {
    console.error('Get user rank error:', error);
    res.status(500).json({ message: 'Failed to fetch user rank' });
  }
});

// Update leaderboard (internal function)
router.post('/update', authenticateToken, async (req, res) => {
  try {
    // This would typically be called by a background job
    // For now, we'll just return success
    res.json({ message: 'Leaderboard update initiated' });
  } catch (error) {
    console.error('Update leaderboard error:', error);
    res.status(500).json({ message: 'Failed to update leaderboard' });
  }
});

module.exports = router;
