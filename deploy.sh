#!/bin/bash
# poker-odds デプロイスクリプト
# 使い方: bash deploy.sh "コミットメッセージ"

MESSAGE="${1:-update}"

echo "=== ビルド確認 ==="
cd client && npm run build
if [ $? -ne 0 ]; then
  echo "❌ クライアントのビルドに失敗しました"
  exit 1
fi
cd ..

cd server && npx tsc
if [ $? -ne 0 ]; then
  echo "❌ サーバーのビルドに失敗しました"
  exit 1
fi
cd ..

echo "=== Git push ==="
git add -A
git commit -m "$MESSAGE"
git push

echo "✅ デプロイ完了！"
