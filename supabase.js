
const SUPABASE_URL = "https://wcmjrggeqpygjurfrupr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Pxmd7_K-bgHEIuQ9yjDpsw_ZmD6K-CK";

window.supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
