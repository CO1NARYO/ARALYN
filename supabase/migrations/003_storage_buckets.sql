-- ============================================================================
-- ARALYN LMS - Migration 003: Supabase Storage Buckets & Policies
-- ============================================================================

-- 1. Bucket for course learning materials (PDF, PPT, PPTX)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'learning-materials',
  'learning-materials',
  FALSE,
  52428800, -- 50 MB
  ARRAY[
    'application/pdf',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- 2. Private bucket for student assignment submissions
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'assignment-submissions',
  'assignment-submissions',
  FALSE,
  26214400, -- 25 MB
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/zip',
    'application/x-zip-compressed',
    'text/plain'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- Storage RLS Policies
-- ----------------------------------------------------------------------------

-- Authenticated students can download/view published learning materials
CREATE POLICY "Authenticated users can read learning materials"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'learning-materials');

-- Students can upload assignment files only under their own user ID prefix: <uid>/<assignment_id>/<file>
CREATE POLICY "Students can upload own assignment files"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'assignment-submissions'
    AND (storage.foldername(name))[1] = (select auth.uid()::text)
  );

CREATE POLICY "Students can view own assignment files"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'assignment-submissions'
    AND (storage.foldername(name))[1] = (select auth.uid()::text)
  );

CREATE POLICY "Students can update own assignment files"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'assignment-submissions'
    AND (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  WITH CHECK (
    bucket_id = 'assignment-submissions'
    AND (storage.foldername(name))[1] = (select auth.uid()::text)
  );
