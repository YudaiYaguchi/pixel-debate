# AI Conversation – Web

Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui のフロントエンドです。

## 開発

```bash
cp .env.example .env   # LLM_BASE_URL などを設定
npm install
npm run dev            # http://localhost:3000
```

## ディレクトリ構成

**Feature-based（機能ベース）** を採用しています。機能ごとにコンポーネント・API・型をまとめ、`app/` はルーティングに専念させます。

```
apps/web/
├─ app/                        # ルーティングと薄いページ/Route Handler のみ
│  ├─ api/chat/route.ts        # HTTP の入出力だけ。ロジックは features に委譲
│  ├─ layout.tsx
│  ├─ page.tsx
│  └─ globals.css
├─ features/                   # 機能単位（中心になる層）
│  └─ chat/
│     ├─ components/           # ChatPanel など、この機能専用の UI
│     ├─ server/               # サーバー専用処理（LLM 呼び出し。server-only で保護）
│     ├─ api.ts                # ブラウザ → /api/chat の fetch ラッパー
│     ├─ types.ts              # zod スキーマと型（リクエスト検証に使用）
│     └─ index.ts              # 公開 API（外部はここ経由で import）
├─ components/
│  └─ ui/                      # shadcn/ui の汎用部品のみ（業務ロジック禁止）
└─ lib/                        # 共通ユーティリティ（cn など）
```

## 設計ルール

1. **依存は一方向**: `app → features → components/ui, lib`。逆向きの import は禁止です。
2. **features 同士は直接 import しない**: 共有したくなったら `components/ui` か `lib` に移します。
3. **`app/` に業務ロジックを書かない**: ページは features のコンポーネントを組み立てるだけ、Route Handler は入出力の変換だけにします。
4. **コロケーション**: 1 つの機能でしか使わないものは、その `features/<name>/` の中に置きます。他でも必要になったら（目安: 3 回使われたら）共通化します。
5. **Server / Client の境界**: 基本は Server Component。状態やイベントが必要な部品だけ `"use client"` を付けます。`features/*/server/` はブラウザから import しません。
6. **外部への公開は `index.ts` 経由**: `features/chat/index.ts` で export したものだけを他の層が使います。

## 新しい機能の追加手順

```
features/<name>/
├─ components/
├─ api.ts       # 必要なら
├─ server/      # 必要なら
├─ types.ts
└─ index.ts
```

`app/` から `@/features/<name>` を import して使います。

## shadcn/ui

```bash
npx shadcn@latest add <component>   # components/ui/ に追加される
```

プロジェクト全体のセットアップ手順（Ollamaの起動を含む）はリポジトリ直下の [README](../../README.md) を参照してください。
