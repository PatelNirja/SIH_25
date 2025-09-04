const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get dashboard statistics
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let stats = {};

    if (userRole === 'admin') {
      // Admin dashboard stats
      const [
        totalUsersResult,
        totalStudentsResult,
        totalTeachersResult,
        totalChallengesResult,
        totalModulesResult,
        totalPointsResult,
        totalCo2Result,
        activeUsersResult
      ] = await Promise.all([
        pool.query('SELECT COUNT(*) as count FROM users'),
        pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'student'"),
        pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'teacher'"),
        pool.query('SELECT COUNT(*) as count FROM eco_challenges WHERE is_active = true'),
        pool.query('SELECT COUNT(*) as count FROM learning_modules WHERE is_active = true'),
        pool.query('SELECT COALESCE(SUM(eco_points), 0) as total FROM users'),
        pool.query('SELECT COALESCE(SUM(total_co2_saved), 0) as total FROM users'),
        pool.query("SELECT COUNT(*) as count FROM users WHERE last_login > NOW() - INTERVAL '7 days'")
      ]);

      stats = {
        totalUsers: parseInt(totalUsersResult.rows[0].count),
        totalStudents: parseInt(totalStudentsResult.rows[0].count),
        totalTeachers: parseInt(totalTeachersResult.rows[0].count),
        totalChallenges: parseInt(totalChallengesResult.rows[0].count),
        totalModules: parseInt(totalModulesResult.rows[0].count),
        totalPoints: parseInt(totalPointsResult.rows[0].total),
        totalCo2Saved: parseFloat(totalCo2Result.rows[0].total),
        activeUsers: parseInt(activeUsersResult.rows[0].count)
      };
    } else if (userRole === 'teacher') {
      // Teacher dashboard stats
      const [
        studentsInSchoolResult,
        challengesCompletedResult,
        schoolRankResult,
        schoolCo2Result
      ] = await Promise.all([
        pool.query(`
          SELECT COUNT(*) as count 
          FROM users 
          WHERE school_id = $1 AND role = 'student' AND is_verified = true
        `, [req.user.school_id]),
        pool.query(`
          SELECT COUNT(*) as count 
          FROM user_challenges uc
          JOIN users u ON uc.user_id = u.id
          WHERE u.school_id = $1 AND uc.status = 'verified'
        `, [req.user.school_id]),
        pool.query(`
          SELECT RANK() OVER (ORDER BY COALESCE(SUM(u.eco_points), 0) DESC) as rank
          FROM schools s
          LEFT JOIN users u ON s.id = u.school_id AND u.role = 'student' AND u.is_verified = true
          GROUP BY s.id
          HAVING s.id = $1
        `, [req.user.school_id]),
        pool.query(`
          SELECT COALESCE(SUM(u.total_co2_saved), 0) as total
          FROM users u
          WHERE u.school_id = $1 AND u.role = 'student' AND u.is_verified = true
        `, [req.user.school_id])
      ]);

      stats = {
        studentsInSchool: parseInt(studentsInSchoolResult.rows[0].count),
        challengesCompleted: parseInt(challengesCompletedResult.rows[0].count),
        schoolRank: schoolRankResult.rows[0]?.rank || 0,
        schoolCo2Saved: parseFloat(schoolCo2Result.rows[0].total)
      };
    } else {
      // Student dashboard stats
      const [
        userStatsResult,
        badgesEarnedResult,
        streakDaysResult
      ] = await Promise.all([
        pool.query(`
          SELECT eco_points, level, total_co2_saved
          FROM users 
          WHERE id = $1
        `, [userId]),
        pool.query(`
          SELECT COUNT(*) as count
          FROM user_badges
          WHERE user_id = $1
        `, [userId]),
        pool.query(`
          SELECT COUNT(DISTINCT DATE(created_at)) as count
          FROM activity_logs
          WHERE user_id = $1 AND created_at > NOW() - INTERVAL '30 days'
        `, [userId])
      ]);

      stats = {
        ecoPoints: parseInt(userStatsResult.rows[0].eco_points),
        level: parseInt(userStatsResult.rows[0].level),
        totalCo2Saved: parseFloat(userStatsResult.rows[0].total_co2_saved),
        badgesEarned: parseInt(badgesEarnedResult.rows[0].count),
        streakDays: parseInt(streakDaysResult.rows[0].count)
      };
    }

    res.json(stats);
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard statistics' });
  }
});

// Get user statistics
router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Check if user can access this data
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const [
      userResult,
      challengesCompletedResult,
      modulesCompletedResult,
      badgesEarnedResult,
      recentActivityResult
    ] = await Promise.all([
      pool.query(`
        SELECT eco_points, level, total_co2_saved, created_at
        FROM users 
        WHERE id = $1
      `, [userId]),
      pool.query(`
        SELECT COUNT(*) as count
        FROM user_challenges
        WHERE user_id = $1 AND status = 'verified'
      `, [userId]),
      pool.query(`
        SELECT COUNT(*) as count
        FROM user_progress
        WHERE user_id = $1
      `, [userId]),
      pool.query(`
        SELECT COUNT(*) as count
        FROM user_badges
        WHERE user_id = $1
      `, [userId]),
      pool.query(`
        SELECT activity_type, points_earned, created_at
        FROM activity_logs
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT 10
      `, [userId])
    ]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = userResult.rows[0];

    res.json({
      user: {
        ecoPoints: parseInt(user.eco_points),
        level: parseInt(user.level),
        totalCo2Saved: parseFloat(user.total_co2_saved),
        joinDate: user.created_at
      },
      challengesCompleted: parseInt(challengesCompletedResult.rows[0].count),
      modulesCompleted: parseInt(modulesCompletedResult.rows[0].count),
      badgesEarned: parseInt(badgesEarnedResult.rows[0].count),
      recentActivity: recentActivityResult.rows
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Failed to fetch user statistics' });
  }
});

// Get school statistics
router.get('/school/:schoolId', authenticateToken, requireRole(['admin', 'teacher']), async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    // Check if teacher can access this school's data
    if (req.user.role === 'teacher' && req.user.school_id !== schoolId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const [
      schoolResult,
      studentsResult,
      challengesResult,
      modulesResult,
      totalPointsResult,
      totalCo2Result,
      topStudentsResult
    ] = await Promise.all([
      pool.query(`
        SELECT name, city, state, total_students, total_eco_points
        FROM schools
        WHERE id = $1
      `, [schoolId]),
      pool.query(`
        SELECT COUNT(*) as count
        FROM users
        WHERE school_id = $1 AND role = 'student' AND is_verified = true
      `, [schoolId]),
      pool.query(`
        SELECT COUNT(*) as count
        FROM user_challenges uc
        JOIN users u ON uc.user_id = u.id
        WHERE u.school_id = $1 AND uc.status = 'verified'
      `, [schoolId]),
      pool.query(`
        SELECT COUNT(*) as count
        FROM user_progress up
        JOIN users u ON up.user_id = u.id
        WHERE u.school_id = $1
      `, [schoolId]),
      pool.query(`
        SELECT COALESCE(SUM(eco_points), 0) as total
        FROM users
        WHERE school_id = $1 AND role = 'student' AND is_verified = true
      `, [schoolId]),
      pool.query(`
        SELECT COALESCE(SUM(total_co2_saved), 0) as total
        FROM users
        WHERE school_id = $1 AND role = 'student' AND is_verified = true
      `, [schoolId]),
      pool.query(`
        SELECT first_name, last_name, eco_points, level
        FROM users
        WHERE school_id = $1 AND role = 'student' AND is_verified = true
        ORDER BY eco_points DESC
        LIMIT 5
      `, [schoolId])
    ]);

    if (schoolResult.rows.length === 0) {
      return res.status(404).json({ message: 'School not found' });
    }

    const school = schoolResult.rows[0];

    res.json({
      school: {
        name: school.name,
        city: school.city,
        state: school.state,
        totalStudents: parseInt(school.total_students),
        totalEcoPoints: parseInt(school.total_eco_points)
      },
      students: parseInt(studentsResult.rows[0].count),
      challengesCompleted: parseInt(challengesResult.rows[0].count),
      modulesCompleted: parseInt(modulesResult.rows[0].count),
      totalPoints: parseInt(totalPointsResult.rows[0].total),
      totalCo2Saved: parseFloat(totalCo2Result.rows[0].total),
      topStudents: topStudentsResult.rows
    });
  } catch (error) {
    console.error('Get school stats error:', error);
    res.status(500).json({ message: 'Failed to fetch school statistics' });
  }
});

// Get impact metrics
router.get('/impact', authenticateToken, async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    
    const [
      totalCo2Result,
      totalChallengesResult,
      totalUsersResult,
      co2ByCategoryResult
    ] = await Promise.all([
      pool.query(`
        SELECT COALESCE(SUM(total_co2_saved), 0) as total
        FROM users
        WHERE created_at > NOW() - INTERVAL '${period} days'
      `),
      pool.query(`
        SELECT COUNT(*) as count
        FROM user_challenges
        WHERE status = 'verified' AND verified_at > NOW() - INTERVAL '${period} days'
      `),
      pool.query(`
        SELECT COUNT(*) as count
        FROM users
        WHERE created_at > NOW() - INTERVAL '${period} days'
      `),
      pool.query(`
        SELECT ec.category, COALESCE(SUM(ec.co2_saved), 0) as total
        FROM user_challenges uc
        JOIN eco_challenges ec ON uc.challenge_id = ec.id
        WHERE uc.status = 'verified' AND uc.verified_at > NOW() - INTERVAL '${period} days'
        GROUP BY ec.category
        ORDER BY total DESC
      `)
    ]);

    res.json({
      period: parseInt(period),
      totalCo2Saved: parseFloat(totalCo2Result.rows[0].total),
      totalChallenges: parseInt(totalChallengesResult.rows[0].count),
      totalUsers: parseInt(totalUsersResult.rows[0].count),
      co2ByCategory: co2ByCategoryResult.rows.map(row => ({
        category: row.category,
        co2Saved: parseFloat(row.total)
      }))
    });
  } catch (error) {
    console.error('Get impact metrics error:', error);
    res.status(500).json({ message: 'Failed to fetch impact metrics' });
  }
});

// Get activity logs
router.get('/activities', authenticateToken, async (req, res) => {
  try {
    const { userId, limit = 50, offset = 0 } = req.query;
    
    // Check if user can access this data
    if (userId && req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const targetUserId = userId || req.user.id;

    const result = await pool.query(
      `SELECT activity_type, activity_data, points_earned, created_at
       FROM activity_logs
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [targetUserId, parseInt(limit), parseInt(offset)]
    );

    res.json({
      activities: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get activity logs error:', error);
    res.status(500).json({ message: 'Failed to fetch activity logs' });
  }
});

module.exports = router;
