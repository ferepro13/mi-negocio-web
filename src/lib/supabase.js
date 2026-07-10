import { createClient } from '@supabase/supabase-js'
import { getEnv, hasSupabaseEnv } from './env.js'

const { supabaseUrl, supabaseAnonKey } = getEnv()

export const supabase = hasSupabaseEnv()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null
