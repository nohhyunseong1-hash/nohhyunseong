/**
 * api/analyze.js
 * 감성 분석 API 핸들러 (Vercel Serverless Function 스타일)
 */

const { OpenAI } = require('openai');
const { supabase } = require('../lib/supabase');
require('dotenv').config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

module.exports = async (req, res) => {
  // POST 요청만 허용
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  const { text } = req.body;

  // 1. 입력값 검증
  if (!text || text.trim().length === 0) {
    return res.status(400).json({ success: false, message: '분석할 텍스트를 입력해주세요.' });
  }

  if (text.length > 1000) {
    return res.status(400).json({ success: false, message: '텍스트는 최대 1,000자까지 입력할 수 있습니다.' });
  }

  try {
    // 2. OpenAI API 호출
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // 가성비와 성능이 뛰어난 모델 사용
      messages: [
        {
          role: 'system',
          content: `당신은 한국어 텍스트의 감성을 분석하는 AI입니다. 
          입력 문장을 positive, negative, neutral 중 하나로 분류하세요. 
          반드시 JSON 형식으로만 응답하세요. 
          confidence는 0부터 100 사이의 정수입니다. 
          reason은 한국어 2~3문장으로 작성하세요.`
        },
        {
          role: 'user',
          content: `다음 텍스트의 감성을 분석하세요.\n\n텍스트:\n${text}\n\n응답 형식:\n{\n  "sentiment": "positive | negative | neutral",\n  "confidence": 0-100,\n  "reason": "분석 이유"\n}`
        }
      ],
      response_format: { type: 'json_object' }
    });

    const aiResult = JSON.parse(response.choices[0].message.content);

    // 3. 데이터 정규화 (한글 라벨 추가)
    const sentimentLabelMap = {
      positive: '긍정',
      negative: '부정',
      neutral: '중립'
    };

    const resultData = {
      sentiment: aiResult.sentiment,
      sentimentLabel: sentimentLabelMap[aiResult.sentiment] || '알 수 없음',
      confidence: aiResult.confidence,
      reason: aiResult.reason
    };

    // 4. Supabase에 결과 저장 (비동기, 실패해도 API 응답에는 지장 없음)
    try {
      await supabase.from('sentiment_analyses').insert([
        {
          input_text: text,
          sentiment: resultData.sentiment,
          sentiment_label: resultData.sentimentLabel,
          confidence: resultData.confidence,
          reason: resultData.reason
        }
      ]);
    } catch (dbError) {
      console.error('Database insertion error:', dbError);
      // DB 저장 실패는 서버 로그만 남기고 사용자에게는 결과를 반환합니다.
    }

    // 5. 최종 응답 반환
    return res.status(200).json({
      success: true,
      data: resultData
    });

  } catch (error) {
    console.error('OpenAI API error:', error);
    return res.status(500).json({
      success: false,
      message: '감성 분석 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.'
    });
  }
};
