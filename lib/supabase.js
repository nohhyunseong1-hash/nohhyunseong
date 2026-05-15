/**
 * lib/supabase.js
 * Supabase 클라이언트 초기화 모듈
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.warn('주의: SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY가 환경 변수에 설정되지 않았습니다.');
}

// 서버사이드에서만 사용하므로 Service Role Key를 사용합니다.
const supabase = createClient(supabaseUrl, supabaseServiceKey);

module.exports = { supabase };
