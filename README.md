# 🌱 EcoQuest - Gamified Environmental Learning Platform

EcoQuest is an engaging and interactive web platform that teaches students about environmental sustainability through gamified learning, real-world eco-tasks, and community competitions.

## 🎯 Project Overview

EcoQuest empowers students to learn about environmental sustainability through:
- **Gamified Learning**: Interactive modules, quizzes, and real-world scenarios
- **Eco-Challenges**: Real-world tasks that students can complete to earn points
- **Community Features**: School eco-clubs, events, and competitions
- **Progress Tracking**: Points, levels, badges, and leaderboards
- **Impact Measurement**: CO₂ reduction tracking and environmental impact metrics

## 🚀 Features

### Core Features
- **User Roles**: Students, Teachers, and Admins with role-based access
- **Gamification System**: Points, levels, badges, and leaderboards
- **Learning Modules**: Interactive content on climate change, biodiversity, waste management
- **Eco-Challenges**: Real-world tasks with verification and rewards
- **Community**: Eco-clubs, events, and school-wide competitions
- **Analytics**: Impact tracking and progress monitoring

### Technical Features
- **Modern UI**: React with styled-components and Framer Motion
- **Responsive Design**: Mobile-first approach for student accessibility
- **Real-time Updates**: Live leaderboards and progress tracking
- **Secure Authentication**: JWT-based auth with role management
- **Database**: PostgreSQL with optimized queries and indexing

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern React with hooks and context
- **Styled Components** - CSS-in-JS styling
- **Framer Motion** - Smooth animations and transitions
- **React Query** - Server state management
- **React Router** - Client-side routing
- **React Hook Form** - Form handling and validation

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **PostgreSQL** - Relational database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Helmet** - Security middleware

### Development Tools
- **Concurrently** - Run multiple commands
- **Nodemon** - Auto-restart server
- **ESLint** - Code linting
- **Prettier** - Code formatting

## 📁 Project Structure

```
ecoquest-platform/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context providers
│   │   ├── services/       # API services
│   │   ├── styles/         # Theme and global styles
│   │   └── App.js          # Main app component
│   └── package.json
├── server/                 # Node.js backend
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── config/             # Database configuration
│   ├── database/           # Database schema and migrations
│   └── index.js            # Server entry point
├── package.json            # Root package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecoquest-platform
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   ```bash
   # Copy the example environment file
   cp server/.env.example server/.env
   
   # Edit server/.env with your database credentials
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=ecoquest
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   JWT_SECRET=your_super_secret_jwt_key_here
   ```

4. **Set up the database**
   ```bash
   # Create the database
   createdb ecoquest
   
   # Run the schema
   psql -d ecoquest -f server/database/schema.sql
   ```

5. **Start the development servers**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on http://localhost:5000
   - Frontend development server on http://localhost:3000

## 📊 Database Schema

The database includes tables for:
- **Users** - Student, teacher, and admin accounts
- **Schools** - Educational institutions
- **Learning Modules** - Educational content
- **Eco Challenges** - Real-world tasks
- **User Progress** - Learning and challenge completion
- **Badges** - Achievement system
- **Leaderboards** - Rankings and competitions
- **Eco Clubs** - Community groups
- **Events** - School-wide activities

## 🎮 User Roles

### Students
- Complete learning modules and quizzes
- Participate in eco-challenges
- Earn points and badges
- Join eco-clubs and events
- Track personal progress

### Teachers
- Monitor student activities
- Verify challenge completions
- Create custom challenges
- View class analytics
- Manage school events

### Admins
- Manage platform content
- Oversee all users and activities
- View platform-wide analytics
- Manage badges and rewards
- System configuration

## 🌟 Key Features

### Gamification
- **Points System**: Earn points for completing activities
- **Levels**: Progress through levels based on points earned
- **Badges**: Unlock achievements for milestones
- **Leaderboards**: Compete with peers and schools

### Learning Content
- **Interactive Modules**: Engaging lessons on environmental topics
- **Quizzes**: Test knowledge after each module
- **Real-world Scenarios**: Decision-based learning experiences

### Eco-Challenges
- **Daily/Weekly Tasks**: Regular environmental actions
- **Verification System**: Photo and location-based proof
- **Impact Tracking**: CO₂ reduction calculations
- **Rewards**: Points and badges for completion

### Community Features
- **Eco-Clubs**: School-based environmental groups
- **Events**: Special campaigns and competitions
- **Social Sharing**: Share achievements and impact

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Learning
- `GET /api/modules` - Get learning modules
- `POST /api/modules/:id/complete` - Complete module

### Challenges
- `GET /api/challenges` - Get eco-challenges
- `POST /api/challenges/:id/start` - Start challenge
- `POST /api/challenges/:id/submit` - Submit challenge

### Analytics
- `GET /api/analytics/dashboard` - Dashboard statistics
- `GET /api/leaderboard` - Leaderboard data

## 🎨 UI/UX Design

- **Mobile-First**: Optimized for student smartphones
- **Gamified Elements**: Progress bars, avatars, animations
- **Nature Theme**: Green color palette with environmental icons
- **Accessibility**: WCAG compliant design
- **Responsive**: Works on all device sizes

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Environment Setup
- Set production environment variables
- Configure database connection
- Set up SSL certificates
- Configure domain and hosting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Educational institutions for feedback and testing
- Environmental organizations for content guidance
- Open source community for tools and libraries

## 📞 Support

For support and questions:
- Email: hello@ecoquest.edu
- Documentation: [Link to docs]
- Issues: [GitHub Issues]

---

**Made with 🌱 for a sustainable future**
