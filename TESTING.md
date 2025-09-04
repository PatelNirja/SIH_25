# 🧪 EcoQuest Testing Guide

This guide will help you test Part 1 of the EcoQuest platform to ensure everything is working correctly.

## 🚀 Quick Start

### 1. Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Git

### 2. Installation & Setup

```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd ecoquest-platform

# Install all dependencies
npm run install-all

# Set up environment variables
cp server/.env.example server/.env
# Edit server/.env with your database credentials

# Set up the database
npm run setup-db

# Start development servers
npm run dev
```

### 3. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 🧪 Testing Checklist

### ✅ Database Setup
- [ ] PostgreSQL is running
- [ ] Database `ecoquest` is created
- [ ] All tables are created successfully
- [ ] Sample data is inserted
- [ ] Test users are created

### ✅ Backend API Testing

#### Authentication Endpoints
- [ ] `POST /api/auth/register` - User registration
- [ ] `POST /api/auth/login` - User login
- [ ] `GET /api/auth/me` - Get current user profile
- [ ] `PUT /api/auth/profile` - Update user profile

#### Learning Modules
- [ ] `GET /api/modules` - List all modules
- [ ] `GET /api/modules/:id` - Get specific module
- [ ] `POST /api/modules/:id/complete` - Complete module

#### Eco Challenges
- [ ] `GET /api/challenges` - List all challenges
- [ ] `GET /api/challenges/:id` - Get specific challenge
- [ ] `POST /api/challenges/:id/start` - Start challenge
- [ ] `POST /api/challenges/:id/submit` - Submit challenge

#### Leaderboard
- [ ] `GET /api/leaderboard` - Get leaderboard
- [ ] `GET /api/leaderboard/school/:id` - Get school leaderboard

#### Analytics
- [ ] `GET /api/analytics/dashboard` - Dashboard stats
- [ ] `GET /api/analytics/user/:id` - User stats

### ✅ Frontend Testing

#### Landing Page
- [ ] Page loads correctly
- [ ] All sections are visible
- [ ] Navigation works
- [ ] Call-to-action buttons work

#### Authentication
- [ ] Registration form works
- [ ] Login form works
- [ ] Form validation works
- [ ] Error messages display correctly
- [ ] Success redirects work

#### Dashboard (After Login)
- [ ] User-specific data displays
- [ ] Stats cards show correct information
- [ ] Navigation between pages works
- [ ] Responsive design works on mobile

#### Learning Modules
- [ ] Module list loads
- [ ] Filtering works
- [ ] Search functionality works
- [ ] Module cards display correctly

#### Challenges
- [ ] Challenge list loads
- [ ] Filtering by category/difficulty works
- [ ] Challenge cards display correctly
- [ ] Status badges show correctly

#### Leaderboard
- [ ] Leaderboard loads
- [ ] Period filtering works
- [ ] Individual/School toggle works
- [ ] Rankings display correctly

#### Profile
- [ ] User information displays
- [ ] Edit functionality works
- [ ] Stats are accurate
- [ ] Badge showcase works

### ✅ Role-Based Access Testing

#### Student Account
- [ ] Can access dashboard, learning, challenges, leaderboard, profile
- [ ] Cannot access admin or teacher dashboards
- [ ] Can complete modules and challenges
- [ ] Can view own progress

#### Teacher Account
- [ ] Can access teacher dashboard
- [ ] Can view student activities
- [ ] Can verify challenges
- [ ] Cannot access admin features

#### Admin Account
- [ ] Can access admin dashboard
- [ ] Can view all users
- [ ] Can manage content
- [ ] Can view platform analytics

## 🔧 Manual Testing Steps

### 1. Test User Registration
1. Go to http://localhost:3000/register
2. Fill out the registration form
3. Select "Student" role
4. Submit the form
5. Verify you're redirected to dashboard
6. Check that user data appears correctly

### 2. Test User Login
1. Go to http://localhost:3000/login
2. Use test credentials:
   - Admin: admin@ecoquest.edu / admin123
   - Teacher: teacher@ecoquest.edu / teacher123
   - Student: student@ecoquest.edu / student123
3. Verify successful login and redirect

### 3. Test Dashboard Functionality
1. Login as a student
2. Verify dashboard loads with user stats
3. Check that all navigation links work
4. Test responsive design on mobile

### 4. Test Learning Modules
1. Navigate to Learning page
2. Verify modules load correctly
3. Test filtering by category
4. Test search functionality
5. Try to complete a module (if implemented)

### 5. Test Eco Challenges
1. Navigate to Challenges page
2. Verify challenges load correctly
3. Test filtering by category and difficulty
4. Try to start a challenge
5. Check challenge status updates

### 6. Test Leaderboard
1. Navigate to Leaderboard page
2. Verify rankings display correctly
3. Test period filtering (All Time, Monthly, Weekly)
4. Test Individual vs School view

### 7. Test Profile Management
1. Navigate to Profile page
2. Verify user information displays
3. Test edit functionality
4. Check stats accuracy

## 🐛 Common Issues & Solutions

### Database Connection Issues
```bash
# Check if PostgreSQL is running
pg_ctl status

# Check database exists
psql -l | grep ecoquest

# Recreate database if needed
dropdb ecoquest
createdb ecoquest
npm run setup-db
```

### Port Already in Use
```bash
# Kill processes using ports 3000 or 5000
lsof -ti:3000 | xargs kill -9
lsof -ti:5000 | xargs kill -9
```

### Module Not Found Errors
```bash
# Reinstall dependencies
rm -rf node_modules
npm run install-all
```

### Environment Variables
Make sure your `server/.env` file has:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecoquest
DB_USER=your_db_user
DB_PASSWORD=your_db_password
JWT_SECRET=your_super_secret_jwt_key_here
```

## 📊 Performance Testing

### Load Testing
- Test with multiple users
- Check database query performance
- Monitor memory usage
- Test API response times

### Mobile Testing
- Test on different screen sizes
- Check touch interactions
- Verify responsive design
- Test on actual mobile devices

## 🎯 Success Criteria

Part 1 is considered successful when:
- [ ] All pages load without errors
- [ ] Authentication works correctly
- [ ] Role-based access is enforced
- [ ] Database operations work
- [ ] UI is responsive and user-friendly
- [ ] All API endpoints respond correctly
- [ ] Sample data displays properly

## 📝 Reporting Issues

If you encounter issues:
1. Check the browser console for errors
2. Check the server logs for errors
3. Verify database connection
4. Check environment variables
5. Document the issue with steps to reproduce

## 🚀 Next Steps

Once Part 1 testing is complete:
- Fix any identified issues
- Optimize performance if needed
- Proceed to Part 2: Gamification System
- Add more comprehensive testing

---

**Happy Testing! 🌱**
