# TaskNote（TODO管理アプリ）

![CI](https://github.com/yuu-onsoku/todo-app/actions/workflows/ci.yml/badge.svg)

TODOを登録・一覧表示・絞り込み・編集・削除できるWebアプリです。
画面は React、API は C#（ASP.NET Core）、DB は PostgreSQL で作成し、Microsoft Azure で公開しています。

- 公開URL：https://nice-island-0ce502500.3.azurestaticapps.net
- システム構成図：[docs/architecture.png](docs/architecture.png)

## 目次
- [主な機能](#主な機能)
- [使用技術](#使用技術)
- [システム構成](#システム構成)
- [APIの仕様](#apiの仕様)
- [フォルダ構成](#フォルダ構成)
- [ローカルでの起動方法](#ローカルでの起動方法)
- [テスト・品質チェック](#テスト品質チェック)
- [デプロイ](#デプロイ)
- [設計で工夫した点](#設計で工夫した点)
- [今後の改善点](#今後の改善点)
- [開発の進め方](#開発の進め方)

## 主な機能
| 機能 | 内容 |
|---|---|
| 登録（C） | 内容（全角100文字まで）・予定日を入力して登録。作成日時・更新日時はサーバー側で付与 |
| 一覧・絞り込み（R） | 「全件 / 未完了のみ / 完了のみ」をタブで切り替え。各タブに件数を表示 |
| 更新（U） | 編集ダイアログで内容・完了状態・予定日を変更。一覧のチェックボックスで完了/未完了も切り替え可能 |
| 削除（D） | 確認ダイアログを表示したうえで、DBから物理削除 |

### 見やすさ・操作しやすさの工夫
- 予定日に応じて「期限超過」「本日期限」「未完了」「完了」のバッジを表示
- 入力欄に文字数カウンター（○ / 100）を表示
- 削除前に、対象のTODOの内容と「取り消せない」ことを表示
- 入力エラーやAPIのエラーを画面にメッセージで表示
- 送信中はボタンを押せないようにして、二重登録を防止

## 使用技術
| 区分 | 技術 |
|---|---|
| 画面 | React 19 / Vite / JavaScript / Tailwind CSS |
| API | C# / ASP.NET Core Web API（.NET 10） |
| DB | PostgreSQL 16 / Entity Framework Core 10（Npgsql） |
| テスト | xUnit / EF Core InMemory / WebApplicationFactory |
| 品質チェック | dotnet format / oxlint / Prettier |
| インフラ | Azure Static Web Apps / Azure App Service / Azure Database for PostgreSQL |
| CI/CD | GitHub Actions |
| UIデザイン | Google Stitch |
| 構成図 | draw.io |

## システム構成
![システム構成図](docs/architecture.png)

| 役割 | サービス | 地域 |
|---|---|---|
| 画面（React） | Azure Static Web Apps（Free） | グローバル配信 |
| API（C#） | Azure App Service（Linux / Free F1） | Japan West |
| DB | Azure Database for PostgreSQL フレキシブル サーバー（B1ms） | Japan East |

### 通信の流れ
1. ブラウザが Static Web Apps から画面ファイル（HTML / JavaScript / CSS）を取得し、ブラウザ上で React が動く（HTTPS / 443）
2. 画面の操作に応じて、ブラウザが App Service の API を直接呼び出し、JSON でやりとりする（HTTPS / 443）
3. API が EF Core（Npgsql）で PostgreSQL に SQL を送り、結果を受け取る（SSL / TCP 5432）

## APIの仕様
ベースURL：`/api/todos`

| メソッド | パス | 内容 | 主なレスポンス |
|---|---|---|---|
| GET | `/api/todos?status=all\|active\|completed` | 一覧取得（絞り込み） | 200 |
| GET | `/api/todos/{id}` | 1件取得 | 200 / 404 |
| POST | `/api/todos` | 登録 | 201 / 400 |
| PUT | `/api/todos/{id}` | 更新 | 200 / 400 / 404 |
| DELETE | `/api/todos/{id}` | 物理削除 | 204 / 404 |

### リクエストの例（POST / PUT）
```json
{
  "content": "牛乳を買う",
  "isCompleted": false,
  "dueDate": "2026-12-25"
}
```

### レスポンスの例
```json
{
  "id": 1,
  "content": "牛乳を買う",
  "isCompleted": false,
  "dueDate": "2026-12-25",
  "createdAt": "2026-12-16T06:30:00Z",
  "updatedAt": "2026-12-16T06:30:00Z"
}
```

### 入力チェック
- 内容：必須、100文字以内（前後の空白は取り除く）
- 予定日：必須
- チェックに通らない場合は 400 とエラーメッセージを返す

## フォルダ構成
```
todo-app/
├── backend/                  … API（ASP.NET Core）
│   ├── Controllers/          … リクエストの受け取りとレスポンスの返却
│   ├── Services/             … 業務ロジック（日時の付与・絞り込みなど）
│   ├── Dtos/                 … APIでやりとりするデータの形
│   ├── Models/               … DBのモデル（Entity）
│   ├── Data/                 … DbContext
│   ├── Migrations/           … DBのマイグレーション
│   └── Program.cs            … 起動時の設定（DI・CORSなど）
├── backend.Tests/            … テスト（xUnit）
├── frontend/                 … 画面（React）
│   └── src/
│       ├── components/       … 画面の部品
│       ├── utils/            … 日付の表示形式の変換
│       ├── api.js            … APIとの通信
│       └── App.jsx           … 画面全体
├── docs/                     … システム構成図
├── .github/workflows/        … CI・自動デプロイの設定
└── todo-app.slnx             … ソリューション
```

## ローカルでの起動方法
### 必要なもの
- .NET SDK 10
- Node.js 22.12 以上
- PostgreSQL 16

### 1. DBを準備する
```bash
sudo service postgresql start
sudo -u postgres psql -c "CREATE DATABASE todo_app;"
```

### 2. APIを起動する
```bash
cd backend

# 接続文字列はユーザーシークレットに保存する（リポジトリに含めない）
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=todo_app;Username=postgres;Password=<パスワード>"

dotnet tool install --global dotnet-ef
dotnet ef database update
dotnet run
```
起動すると `Now listening on: http://localhost:<ポート番号>` と表示されます。

### 3. 画面を起動する
`frontend/.env.development` の `VITE_API_URL` を、APIのURL（`http://localhost:<ポート番号>`）に合わせます。

```bash
cd frontend
npm ci
npm run dev
```
ブラウザで `http://localhost:5173` を開きます。

## テスト・品質チェック
```bash
# API（リポジトリの一番上で実行）
dotnet test                          # テスト（全10件）
dotnet format --verify-no-changes    # フォーマットの確認

# 画面（frontend で実行）
npm run lint                         # リンター
npm run format:check                 # フォーマットの確認
npm run build                        # ビルド
```

### テストの内容
- Serviceの単体テスト（5件）：作成日時・更新日時の付与、3種類の絞り込み
- APIの結合テスト（5件）：登録・取得・更新・削除、101文字で400、存在しないIDで404
- テストでは本番のDBの代わりに EF Core InMemory を使い、時刻は `FakeTimeProvider` で固定する

### CI（GitHub Actions）
main へのpushと、main に向けたPRのたびに、上のチェックを自動で実行します。

## デプロイ
| 対象 | 方法 |
|---|---|
| 画面 | main にpushすると、GitHub Actions が自動でビルドし、Static Web Apps に公開 |
| API | `dotnet publish` で作ったzipを、Azure Cloud Shell から `az webapp deploy` で App Service にデプロイ |
| DB | `dotnet ef database update --connection` で、Azure上のDBにテーブルを作成 |

### Azureの設定
- App Service の環境変数
  - `ConnectionStrings__DefaultConnection`：DBの接続文字列
  - `AllowedOrigins__0`：CORSで許可する画面のURL
- PostgreSQL のファイアウォール
  - Azure内のサービスと、許可したIPアドレスからの接続のみ許可

## 設計で工夫した点
### API
- **層の分離**：Controller（受付）・Service（業務ロジック）・DbContext（DBとのやりとり）に役割を分けた
- **DTO**：DBのモデルをそのまま返さず、APIでやりとりする形を明示的に決めた
- **DI（依存性の注入）**：Controllerはインターフェース `ITodoService` にだけ頼り、テストで差し替えられるようにした
- **TimeProvider**：時計を外から受け取る形にし、テストで作成日時・更新日時を確認できるようにした
- **日時はUTCで保存**：サーバーの地域に関係なく正しく扱えるようにし、画面側で日本時間に変換して表示

### 画面
- 画面を役割ごとの部品（コンポーネント）に分けた
- APIとの通信を `api.js` にまとめた
- APIのURLは環境ごとの設定ファイル（`.env.development` / `.env.production`）で切り替える

### セキュリティ
- パスワードを含む接続文字列は、ローカルではユーザーシークレット、Azureでは環境変数に保存し、GitHubに含めない
- CORSで許可する画面のURLを限定
- 入力チェックを画面とAPIの両方で実施

## 今後の改善点
- **ログイン機能**：現在は全員が同じTODOリストを共有する作りのため、URLを知っていれば誰でも閲覧・編集・削除できる。実際に運用する場合は、ログイン機能を追加し、ユーザーごとに自分のTODOだけを扱えるようにする必要がある
- **APIのデプロイの自動化**：画面と同じように、GitHub Actions で API も自動デプロイできるようにする
- **画面のテスト**：React の部品のテストを追加する

## 開発の進め方
- GitHub の issue で作業を分け、1つの issue ごとにブランチを作成し、PR を作ってマージした
- PR では CI のチェックが通ることを確認してからマージした
- 生成AIは、技術の調べもの・エラーの原因調査・コードの下書き・構成図の見本作りに活用した。生成されたコードは、動作を確認し、内容を理解したうえで取り入れた