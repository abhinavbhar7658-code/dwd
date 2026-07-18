/* ============================================================
   DWD — Supabase Configuration
   ============================================================
   
   DATABASE SETUP (run in Supabase SQL Editor):
   
   -- Contact form submissions table
   CREATE TABLE contacts (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     name TEXT NOT NULL,
     email TEXT NOT NULL,
     phone TEXT,
     service TEXT,
     message TEXT NOT NULL,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );

   -- Enable Row Level Security
   ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

   -- Allow anyone to insert (public contact form)
   CREATE POLICY "Allow public inserts" ON contacts
     FOR INSERT WITH CHECK (true);

   -- Only authenticated users can read
   CREATE POLICY "Authenticated users can read" ON contacts
     FOR SELECT USING (auth.role() = 'authenticated');

   ============================================================ */

let supabaseClient = null;

/**
 * Initialize Supabase client using credentials from env.js
 * @returns {boolean} true if successfully connected
 */
function initSupabase() {
  try {
    // Check that the Supabase SDK is loaded
    if (typeof supabase === 'undefined') {
      console.warn('⚠️ Supabase SDK not loaded. Check your internet connection.');
      return false;
    }

    // Check that ENV config exists (from env.js)
    if (typeof ENV === 'undefined') {
      console.warn('⚠️ ENV not found. Make sure env.js is loaded before supabase-config.js');
      return false;
    }

    // Check that credentials have been configured
    if (!ENV.SUPABASE_URL || ENV.SUPABASE_URL === 'YOUR_SUPABASE_URL' ||
      !ENV.SUPABASE_KEY || ENV.SUPABASE_KEY === 'YOUR_SUPABASE_ANON_KEY') {
      console.warn('⚠️ Supabase not configured. Update credentials in env.js');
      return false;
    }

    supabaseClient = supabase.createClient(ENV.SUPABASE_URL, ENV.SUPABASE_KEY);
    console.log('✅ Supabase connected');
    return true;
  } catch (err) {
    console.error('❌ Supabase initialization failed:', err.message);
    return false;
  }
}

/**
 * Get the Supabase client instance
 * @returns {object|null}
 */
function getSupabase() {
  return supabaseClient;
}
