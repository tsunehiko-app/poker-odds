import express from 'express';
import cors from 'cors';
import path from 'path';
import { simulate, SimulationInput, analyzeOuts } from './poker';

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// 本番環境ではクライアントのビルドを配信
app.use(express.static(path.join(__dirname, '../../client/dist')));

// ===== API =====

// 勝率計算
app.post('/api/calculate', (req, res) => {
  try {
    const { myHand, board, opponents, simulations } = req.body as SimulationInput;

    // バリデーション
    if (!myHand || myHand.length !== 2) {
      return res.status(400).json({ error: '手札は2枚必要です' });
    }
    if (board && board.length > 5) {
      return res.status(400).json({ error: 'ボードは最大5枚です' });
    }
    if (!opponents || opponents.length < 1) {
      return res.status(400).json({ error: '相手は1人以上必要です' });
    }

    const simCount = Math.min(simulations || 10000, 50000); // 最大5万回

    const result = simulate({
      myHand,
      board: board || [],
      opponents,
      simulations: simCount,
    });

    // アウツ分析も付加
    const outsAnalysis = analyzeOuts(myHand, board || []);

    res.json({ ...result, outs: outsAnalysis });
  } catch (err: any) {
    res.status(400).json({ error: err.message || '計算エラー' });
  }
});

// アウツ分析のみ（計算なし）
app.post('/api/outs', (req, res) => {
  try {
    const { myHand, board } = req.body;
    if (!myHand || myHand.length !== 2) {
      return res.status(400).json({ error: '手札は2枚必要です' });
    }
    const result = analyzeOuts(myHand, board || []);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message || '分析エラー' });
  }
});

// SPA用フォールバック
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Poker Odds Server running on port ${PORT}`);
});
