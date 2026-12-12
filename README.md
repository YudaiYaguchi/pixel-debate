# Pixel Debate

複数のAIキャラクターに議題を討論させ、ストリーミングで発言を表示し、最後に司会キャラクターが結論をまとめるドット絵スタイルのWebアプリです。

## 主な機能

- 議題を入力し、賛成派・反対派・技術者などのキャラクターを2〜5体選択
- ラウンドロビン方式で最大3ラウンドを討論
- 発言をトークン単位でリアルタイム表示
- 討論中の停止
- 結論の要約と各キャラクターの最終スタンス表示
- すべてのLLM処理はNext.jsサーバー側で実行

## 技術スタック

- Next.js 16 / React 19 / TypeScript
- Tailwind CSS / shadcn/ui
- Ollama（ローカルLLM）
- Server-Sent Events（Ollamaのストリームをブラウザへ中継）

## 必要なもの

- macOS
- Node.js 20以上
- npm
- [Ollama](https://ollama.com/)

## セットアップ

### 1. Ollamaを起動する

macOS版Ollamaをインストール後、ターミナルで次を実行します。

```bash
ollama pull gemma4
ollama serve
```

通常はOllamaアプリ起動時にサーバーも起動します。起動確認は別ターミナルで行います。

```bash
curl http://localhost:11434/api/tags
```

Ollamaが応答し、モデル一覧に `gemma4` が表示されれば準備完了です。

動作確認（任意）：

```bash
ollama run gemma4 "こんにちは"
```

> モデル名を変更する場合は、`pull`したモデル名を環境変数 `LLM_MODEL` に設定してください。

### 2. 環境変数を設定する

リポジトリのルートから次を実行します。

```bash
cd apps/web
cp .env.example .env
```

デフォルトの `.env.example` はOllamaのローカルURLを使います。

```dotenv
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=gemma4
```

- `LLM_BASE_URL`: OllamaのAPIベースURL
- `LLM_MODEL`: 使用するローカルモデル名

### 3. 依存関係をインストールする

```bash
npm install
```

### 4. Next.jsを起動する

```bash
npm run dev
```

ブラウザで [http://localhost:3000/chats](http://localhost:3000/chats) を開きます。

ルートの `/` はチャットデモ画面です。討論機能は `/chats` にあります。

## よく使うコマンド

すべて `apps/web` ディレクトリで実行します。

```bash
npm run dev    # 開発サーバーを起動
npm run build  # 本番ビルドを作成
npm run start  # 本番ビルドを起動
npm run lint   # ESLintを実行
```

## ディレクトリ構成

```text
apps/
├─ docs/requirements.md   # 要件定義
└─ web/
   ├─ app/
   │  ├─ chats/           # 討論画面
   │  └─ api/debate/      # 討論ストリームAPI
   ├─ features/debate/    # 討論ロジック・UI・ペルソナ
   ├─ features/chat/      # チャットデモ
   └─ components/ui/      # 汎用UIコンポーネント
```

## トラブルシューティング

### Ollamaに接続できない

- Ollamaアプリまたは `ollama serve` が起動しているか確認
- `curl http://localhost:11434/api/tags` が応答するか確認
- `apps/web/.env` の `LLM_BASE_URL` が `http://localhost:11434` になっているか確認
- 環境変数を変更した後はNext.js開発サーバーを再起動

### 指定したモデルが見つからない

```bash
ollama pull gemma4
ollama list
```

一覧にモデルがあることを確認し、`.env` の `LLM_MODEL` を同じ名前に設定します。

### 画面が準備中のまま止まる

ローカルモデルの初回ロードや性能差で時間がかかることがあります。ターミナルにエラーが出ていないか確認し、次のAPI疎通確認を実行してください。

```bash
curl -N http://localhost:11434/api/chat -d '{
  "model": "gemma4",
  "messages": [{"role":"user","content":"こんにちは"}],
  "stream": true
}'
```
