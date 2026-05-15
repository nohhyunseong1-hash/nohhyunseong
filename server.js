/**
 * server.js
 * 로컬 개발 테스트를 위한 Express 서버
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// API 핸들러 가져오기
const analyzeHandler = require('./api/analyze');

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어 설정
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API 라우트 설정
app.post('/api/analyze', async (req, res) => {
  try {
    await analyzeHandler(req, res);
  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({ success: false, message: '서버 내부 오류가 발생했습니다.' });
  }
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`
  🚀 서버가 실행되었습니다!
  🔗 로컬 주소: http://localhost:${PORT}
  📁 프로젝트 경로: ${__dirname}
  `);
});
