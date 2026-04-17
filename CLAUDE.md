# ALcuesto Dock 開発規約

## プロジェクト概要
エールクエストの道具箱「ALcuesto Dock」
URL: dock.alcuesto.jp
最初のツール: CodeSnap（Figma → コード生成）

## 技術スタック
- Next.js（App Router）
- TypeScript
- Tailwind CSS
- @anthropic-ai/sdk
- jszip
- Docker（本番環境）

## ディレクトリ規則
- ページ: src/app/配下
- コンポーネント: src/components/配下
  - dock/: Dockトップ用
  - codesnap/: CodeSnap用
- ユーティリティ: src/lib/配下

## コーディング規則
- TypeScript型は明示的に書く
- async/await使用（Promiseチェーンは使わない）
- エラーハンドリングは必ずtry/catch
- コンポーネントはアロー関数
- APIルートはNext.js Route Handlers

## 重要な制約
- Figma MCP: http://127.0.0.1:3845/mcp（ローカル固定）
- Docker環境ではhost.docker.internal経由でアクセス
- Claude APIキー: .env.localから読む
- ビルドツール設定は触らない
- CSS ModulesよりTailwindを優先

## 命名規則
- コンポーネント: PascalCase（BentoGrid.tsx）
- ユーティリティ: camelCase（figma.ts）
- 定数: UPPER_SNAKE_CASE

## 開発環境
- OS: Windows 11
- Node.js: v20 LTS
- エディタ: Cursor

## Figma MCP について
- Figmaデスクトップアプリが起動している必要がある
- Dev ModeでMCPをONにする必要がある
- 接続先: http://127.0.0.1:3845/mcp
- 接続失敗時はユーザーに分かりやすいエラーを表示

## 過去案件データ
- src/lib/examples.ts に自社コード例を登録
- Claudeへの手本として自動で添付される
- 案件追加時はこのファイルに追記する

## Docker
- マルチステージビルド（deps → builder → runner）
- standalone出力で軽量化
- docker-compose.ymlで環境変数管理
