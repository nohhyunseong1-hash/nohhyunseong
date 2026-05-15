-- 001_create_sentiment_analyses_table.sql
-- 감성 분석 결과를 저장하기 위한 테이블 생성

CREATE TABLE IF NOT EXISTS sentiment_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  input_text TEXT NOT NULL,
  sentiment TEXT NOT NULL CHECK (sentiment IN ('positive', 'negative', 'neutral')),
  sentiment_label TEXT NOT NULL CHECK (sentiment_label IN ('긍정', '부정', '중립')),
  confidence INTEGER NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 인덱스 생성: 생성일 기준 내림차순 정렬 및 감성별 필터링 최적화
CREATE INDEX IF NOT EXISTS sentiment_analyses_created_at_idx ON sentiment_analyses (created_at DESC);
CREATE INDEX IF NOT EXISTS sentiment_analyses_sentiment_idx ON sentiment_analyses (sentiment);

-- 서비스 역할(service_role)만 접근 가능하도록 설정 (보안 강화)
ALTER TABLE sentiment_analyses ENABLE ROW LEVEL SECURITY;

-- 서버사이드 API에서 service_role 키를 사용하여 모든 작업이 가능하도록 정책 설정
CREATE POLICY "Enable all for service_role only" 
ON sentiment_analyses 
FOR ALL 
TO service_role 
USING (true) 
WITH CHECK (true);
