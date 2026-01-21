import { createClient } from '@supabase/supabase-js';

// ข้อมูลจากที่คุณให้มา
const SUPABASE_URL = 'https://sgjlmbgahawaifbxuyja.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_gfRpA3AHnauKqMdt0zMSuA_AChky2Wq';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);