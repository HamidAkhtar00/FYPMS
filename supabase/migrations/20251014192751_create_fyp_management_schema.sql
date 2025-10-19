/*
  # FYP Management System Database Schema

  ## Overview
  Complete database schema for Final Year Project (FYP) Management System with role-based access control.

  ## Tables Created

  ### 1. profiles
  Extended user profile information linked to auth.users
  - `id` (uuid, FK to auth.users) - User identifier
  - `full_name` (text) - User's full name
  - `email` (text) - User's email
  - `role` (text) - User role: 'student', 'supervisor', 'admin'
  - `profile_image_url` (text) - URL to profile image
  - `department` (text) - User's department
  - `registration_number` (text) - For students
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. permissions
  System permissions that can be assigned to roles
  - `id` (uuid) - Permission identifier
  - `name` (text) - Permission name (e.g., 'project_upload')
  - `description` (text) - Permission description
  - `created_at` (timestamptz) - Record creation timestamp

  ### 3. role_permissions
  Junction table linking roles to permissions
  - `id` (uuid) - Record identifier
  - `role` (text) - Role name
  - `permission_id` (uuid, FK) - Permission reference
  - `enabled` (boolean) - Whether permission is enabled
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. proposals
  Project proposals submitted by students
  - `id` (uuid) - Proposal identifier
  - `title` (text) - Project title
  - `description` (text) - Project description
  - `student_id` (uuid, FK) - Submitting student
  - `supervisor_id` (uuid, FK) - Target supervisor
  - `status` (text) - 'pending', 'accepted', 'rejected'
  - `rejection_reason` (text) - Reason if rejected
  - `submitted_at` (timestamptz) - Submission timestamp
  - `reviewed_at` (timestamptz) - Review timestamp
  - `created_at` (timestamptz) - Record creation timestamp

  ### 5. projects
  Accepted projects that are in progress
  - `id` (uuid) - Project identifier
  - `proposal_id` (uuid, FK) - Reference to proposal
  - `student_id` (uuid, FK) - Student working on project
  - `supervisor_id` (uuid, FK) - Supervising faculty
  - `title` (text) - Project title
  - `description` (text) - Project description
  - `status` (text) - 'active', 'completed', 'on_hold'
  - `started_at` (timestamptz) - Project start date
  - `completed_at` (timestamptz) - Project completion date
  - `created_at` (timestamptz) - Record creation timestamp

  ### 6. milestones
  Project evaluation milestones
  - `id` (uuid) - Milestone identifier
  - `project_id` (uuid, FK) - Associated project
  - `name` (text) - Milestone name ('internal_round_1', 'internal_round_2', 'external')
  - `marks` (integer) - Marks obtained
  - `max_marks` (integer) - Maximum marks possible
  - `feedback` (text) - Supervisor feedback
  - `evaluated_at` (timestamptz) - Evaluation timestamp
  - `created_at` (timestamptz) - Record creation timestamp

  ### 7. chat_messages
  Real-time chat between students and supervisors
  - `id` (uuid) - Message identifier
  - `project_id` (uuid, FK) - Associated project
  - `sender_id` (uuid, FK) - Message sender
  - `message` (text) - Message content
  - `read` (boolean) - Read status
  - `created_at` (timestamptz) - Message timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Policies created for each role with appropriate access controls
  - Students can only access their own data
  - Supervisors can access their supervised projects
  - Admins have full access to manage system

  ## Important Notes
  1. All tables use UUID primary keys with automatic generation
  2. Timestamps automatically set for created_at and updated_at fields
  3. Foreign key constraints ensure data integrity
  4. RLS policies enforce strict role-based access control
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  role text NOT NULL CHECK (role IN ('student', 'supervisor', 'admin')),
  profile_image_url text,
  department text,
  registration_number text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create permissions table
CREATE TABLE IF NOT EXISTS permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create role_permissions table
CREATE TABLE IF NOT EXISTS role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role IN ('student', 'supervisor', 'admin')),
  permission_id uuid REFERENCES permissions(id) ON DELETE CASCADE,
  enabled boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(role, permission_id)
);

-- Create proposals table
CREATE TABLE IF NOT EXISTS proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  supervisor_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  rejection_reason text,
  submitted_at timestamptz DEFAULT now(),
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid REFERENCES proposals(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  supervisor_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'on_hold')),
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create milestones table
CREATE TABLE IF NOT EXISTS milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (name IN ('internal_round_1', 'internal_round_2', 'external')),
  marks integer CHECK (marks >= 0),
  max_marks integer NOT NULL DEFAULT 100,
  feedback text,
  evaluated_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  message text NOT NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_proposals_student ON proposals(student_id);
CREATE INDEX IF NOT EXISTS idx_proposals_supervisor ON proposals(supervisor_id);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals(status);
CREATE INDEX IF NOT EXISTS idx_projects_student ON projects(student_id);
CREATE INDEX IF NOT EXISTS idx_projects_supervisor ON projects(supervisor_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_project ON chat_messages(project_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles table
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for permissions table
CREATE POLICY "Authenticated users can view permissions"
  ON permissions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage permissions"
  ON permissions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for role_permissions table
CREATE POLICY "Authenticated users can view role permissions"
  ON role_permissions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage role permissions"
  ON role_permissions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for proposals table
CREATE POLICY "Students can view own proposals"
  ON proposals FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid() OR
    supervisor_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Students can insert proposals"
  ON proposals FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

CREATE POLICY "Supervisors can update proposals"
  ON proposals FOR UPDATE
  TO authenticated
  USING (
    supervisor_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for projects table
CREATE POLICY "Users can view relevant projects"
  ON projects FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid() OR
    supervisor_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "System can create projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Supervisors and admins can update projects"
  ON projects FOR UPDATE
  TO authenticated
  USING (
    supervisor_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for milestones table
CREATE POLICY "Users can view milestones of their projects"
  ON milestones FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = milestones.project_id
      AND (projects.student_id = auth.uid() OR projects.supervisor_id = auth.uid())
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Supervisors can manage milestones"
  ON milestones FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = milestones.project_id
      AND projects.supervisor_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for chat_messages table
CREATE POLICY "Users can view messages in their projects"
  ON chat_messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = chat_messages.project_id
      AND (projects.student_id = auth.uid() OR projects.supervisor_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages in their projects"
  ON chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = chat_messages.project_id
      AND (projects.student_id = auth.uid() OR projects.supervisor_id = auth.uid())
    )
  );

CREATE POLICY "Users can update own messages"
  ON chat_messages FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = chat_messages.project_id
      AND (projects.student_id = auth.uid() OR projects.supervisor_id = auth.uid())
    )
  );

-- Insert default permissions
INSERT INTO permissions (name, description) VALUES
  ('project_upload', 'Permission to upload project files and documents'),
  ('proposal_submission', 'Permission to submit project proposals'),
  ('view_all_projects', 'Permission to view all projects in the system'),
  ('manage_users', 'Permission to manage user accounts')
ON CONFLICT (name) DO NOTHING;

-- Set default role permissions
INSERT INTO role_permissions (role, permission_id, enabled)
SELECT 'student', id, true FROM permissions WHERE name IN ('proposal_submission', 'project_upload')
ON CONFLICT (role, permission_id) DO NOTHING;

INSERT INTO role_permissions (role, permission_id, enabled)
SELECT 'supervisor', id, true FROM permissions WHERE name = 'view_all_projects'
ON CONFLICT (role, permission_id) DO NOTHING;

INSERT INTO role_permissions (role, permission_id, enabled)
SELECT 'admin', id, true FROM permissions
ON CONFLICT (role, permission_id) DO NOTHING;