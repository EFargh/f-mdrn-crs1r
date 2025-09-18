/*
  # Fix Infinite Recursion in Profiles RLS Policies

  The issue is that our profiles policies are trying to query the profiles table
  from within the profiles table policies, causing infinite recursion.

  ## Changes Made:
  1. Drop all existing profiles policies
  2. Create new non-recursive policies:
     - Users can read their own profile (using auth.uid() directly)
     - Users can insert their own profile (using auth.uid() directly)  
     - Users can update their own profile (using auth.uid() directly)
     - Remove the recursive admin policy that was causing the issue

  ## Security:
  - Users can only access their own profile data
  - Admin access will need to be handled differently (via service role or custom claims)
*/

-- Drop all existing policies for profiles table
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;

-- Create new non-recursive policies
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- For admin access, we'll handle it via the Edge Functions using service role
-- This avoids the recursive policy issue entirely