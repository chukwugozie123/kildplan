# KidLearn Authentication System

A complete login system for the KidLearn e-learning platform with MySQL database integration.

## Features

- ✅ User registration and login
- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Session management
- ✅ Protected dashboard access
- ✅ MySQL database integration
- ✅ Responsive design matching existing theme

## Setup Instructions

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Database Setup

1. Make sure MySQL is installed and running
2. Create the database:
   \`\`\`sql
   CREATE DATABASE kidlearn_db;
   \`\`\`
3. Run the setup script:
   \`\`\`bash
   npm run setup-db
   \`\`\`
   Or manually run: `mysql -u root -p kidlearn_db < scripts/setup_database.sql`

### 3. Environment Variables (Optional)

Create a `.env` file for custom configuration:
\`\`\`
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=kidlearn_db
JWT_SECRET=your_secret_key
PORT=3000
\`\`\`

### 4. Start the Server

\`\`\`bash
npm start
\`\`\`

Or for development with auto-reload:
\`\`\`bash
npm run dev
\`\`\`

### 5. Access the Application

- Login Page: http://localhost:3000
- Dashboard: http://localhost:3000/dashboard

## Demo Credentials

- **Username:** parent@kidlearn.com
- **Password:** demo123

## File Structure

\`\`\`
kidlearn-auth-system/
├── login.html # Login page
├── register.html # Registration page
├── dashboard.html # Protected dashboard
├── login.js # Login functionality
├── register.js # Registration functionality
├── auth.js # Authentication utilities
├── server.js # Express server
├── package.json # Dependencies
├── scripts/
│ └── setup_database.sql # Database schema
└── styles.css # Existing styles
\`\`\`

## API Endpoints

- `POST /api/register` - Register new user
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/profile` - Get user profile
- `GET /api/progress` - Get learning progress

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Session management in database
- Protected routes
- Input validation
- SQL injection prevention

## Browser Compatibility

Works with all modern browsers. The system includes fallback demo authentication for when the server is not running.
