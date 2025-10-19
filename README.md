# FYP Management System

A comprehensive Final Year Project (FYP) management system built with React and Supabase. This application enables students to submit project proposals, supervisors to review and evaluate projects, and admins to manage the entire system with role-based permissions.

## Features

### Student Features
- Submit project proposals to specific supervisors
- Track proposal status (pending, accepted, rejected)
- View active projects and milestones
- Receive grades and feedback at different evaluation stages
- Real-time chat with supervisor
- Profile management with image upload

### Supervisor Features
- Review and approve/reject student proposals
- Manage supervised projects
- Evaluate students at different milestones:
  - Internal Round 1
  - Internal Round 2
  - External Evaluation
- Provide marks and detailed feedback
- Real-time chat with students
- Profile management

### Admin Features
- View system statistics and analytics
- Manage all users (students, supervisors, admins)
- Control role-based permissions
- Enable/disable features for specific roles
- Full system oversight

## Tech Stack

- **Frontend**: React 18 with JavaScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime
- **Icons**: Lucide React
- **Build Tool**: Vite

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v16 or higher)
- npm or yarn
- A Supabase account (free tier works fine)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd fyp-management-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Supabase Setup

The project is already configured with a Supabase instance. The database schema and all necessary tables have been created automatically.

**Environment variables are already set in `.env` file:**
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### 4. Database Schema

The following tables are automatically created:
- `profiles` - User profiles with role information
- `permissions` - System permissions
- `role_permissions` - Permission assignments to roles
- `proposals` - Project proposals
- `projects` - Active projects
- `milestones` - Project evaluations
- `chat_messages` - Real-time messaging

### 5. Run the Application

**Development Mode:**
```bash
npm run dev
```

The application will open at `http://localhost:5173`

**Production Build:**
```bash
npm run build
npm run preview
```

## Getting Started

### First Time Setup

1. **Create Your First Account**
   - Open the application in your browser
   - Click "Register here" on the login page
   - Fill in your details and select a role (student, supervisor, or admin)
   - Click "Create Account"

2. **Create an Admin Account** (Recommended)
   - Register with role "Admin"
   - This gives you access to user management and permissions

3. **Create Test Accounts**
   - Create at least one student account
   - Create at least one supervisor account
   - This allows you to test the complete workflow

### Testing the System

#### As a Student:
1. Log in with a student account
2. Go to "My Proposals" tab
3. Click "Submit New Proposal"
4. Fill in project details and select a supervisor
5. Submit the proposal
6. Wait for supervisor to review

#### As a Supervisor:
1. Log in with a supervisor account
2. Go to "Pending Proposals" tab
3. Review student proposals
4. Accept or reject proposals
5. Once accepted, go to "Supervised Projects"
6. Add milestone evaluations with marks and feedback
7. Use the chat feature to communicate

#### As an Admin:
1. Log in with an admin account
2. View system statistics
3. Go to "User Management" to see all users
4. Go to "Permissions" to control feature access
5. Toggle permissions for different roles

## Default Permissions

The system comes with these default permissions:
- `project_upload` - Permission to upload project files
- `proposal_submission` - Permission to submit proposals
- `view_all_projects` - Permission to view all projects
- `manage_users` - Permission to manage user accounts

**Default Role Permissions:**
- Students: `proposal_submission`, `project_upload`
- Supervisors: `view_all_projects`
- Admins: All permissions

## Project Structure

```
fyp-management-system/
├── src/
│   ├── components/
│   │   ├── Admin/              # Admin dashboard components
│   │   ├── Auth/               # Login and Register
│   │   ├── Chat/               # Real-time chat
│   │   ├── Layout/             # Header and layout
│   │   ├── Profile/            # Profile management
│   │   ├── Student/            # Student dashboard
│   │   └── Supervisor/         # Supervisor dashboard
│   ├── contexts/
│   │   └── AuthContext.jsx     # Authentication context
│   ├── lib/
│   │   └── supabase.js         # Supabase client
│   ├── App.jsx                 # Main app component
│   └── main.jsx               # App entry point
├── supabase/
│   └── migrations/            # Database migrations
├── .env                       # Environment variables
└── README.md                  # This file
```

## Key Features Explained

### Role-Based Access Control
The system automatically shows different dashboards based on user role. Access is controlled at both the UI and database level using Row Level Security (RLS).

### Proposal Workflow
1. Student submits proposal to specific supervisor
2. Supervisor receives notification (visible in dashboard)
3. Supervisor reviews and accepts/rejects
4. If accepted, a project is automatically created
5. Student can now see the project and start chatting

### Milestone Evaluation
Supervisors can evaluate students at three stages:
- **Internal Round 1**: First evaluation checkpoint
- **Internal Round 2**: Second evaluation checkpoint
- **External Evaluation**: Final external assessment

Each evaluation includes marks and optional feedback.

### Real-Time Chat
- Chat is only available for active projects
- Messages are delivered in real-time
- Both student and supervisor can see message history
- Messages are marked as read automatically

### Permission Management
Admins can control which roles have access to specific features. Changes take effect immediately but may require a page refresh.

## Troubleshooting

### Account Creation Issues
- Ensure your email is valid and unique
- Password must be at least 6 characters
- All required fields must be filled

### Can't See Data
- Ensure you're logged in with the correct role
- Check that your account has been created successfully
- Try logging out and back in

### Chat Not Working
- Ensure the project is active (proposal must be accepted)
- Check your internet connection
- Refresh the page

### Profile Image Upload
- Image must be less than 5MB
- Supported formats: JPEG, PNG, GIF, WebP
- If upload fails, try a smaller image

## Security Features

- Email/password authentication via Supabase
- Row Level Security (RLS) on all tables
- Users can only access their own data
- Admins have controlled elevated access
- Secure password storage
- Protected API routes

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Database Migrations

All database migrations are located in `supabase/migrations/`. The initial migration includes:
- All table schemas
- Row Level Security policies
- Default permissions and role assignments
- Database triggers for automatic profile creation

## Support

For issues or questions:
1. Check this README first
2. Review the code comments
3. Check Supabase logs in the dashboard
4. Verify your database connection

## Future Enhancements

Potential features to add:
- File upload for project documents
- Email notifications
- Project timeline/Gantt charts
- Advanced reporting and analytics
- Export data to PDF/Excel
- Multi-supervisor support
- Peer review system

## License

This project is for educational purposes.

## Acknowledgments

- Built with React and Supabase
- UI components styled with Tailwind CSS
- Icons from Lucide React
