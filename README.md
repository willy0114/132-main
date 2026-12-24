# 台股快訊（TW Stock Flash）

即時個股新聞查詢、全球大盤走勢、自選股追蹤與警示推播設定的 React 前端應用程式。

## 技術棧

- **框架**：React 19 + TypeScript 7
- **建置工具**：Vite 8（`@vitejs/plugin-react`）
- **樣式**：Tailwind CSS v4（`@tailwindcss/vite`）
- **自動化部署**：GitHub Actions + GitHub Pages

---

## 環境需求

- **Node.js**：`>= 20.19.0`（建議使用 Node.js 22 LTS 或以上版本）
- **npm**：隨 Node.js 內建

---

## 快速開始（本機開發）

### 1. 安裝相依套件

```bash
npm install
```

> 若在 CI/CD 或正式建置環境中，建議改用 `npm ci` 以確保完全依照 `package-lock.json` 安裝鎖定版本。

### 2. 啟動開發伺服器

```bash
npm run dev
```

啟動後於瀏覽器開啟 [http://localhost:3000](http://localhost:3000) 即可預覽。

### 3. 常用指令一覽

| 指令 | 說明 |
| --- | --- |
| `npm run dev` | 啟動本機開發伺服器（預設埠號 `3000`） |
| `npm run typecheck` | 執行 TypeScript 型別檢查（`tsc --noEmit`） |
| `npm run lint` | 執行靜態型別檢查（等同 `typecheck`） |
| `npm run build` | 打包正式環境靜態檔案至 `dist/` |
| `npm run preview` | 本機預覽正式打包結果（預設埠號 `4173`） |
| `npm run clean` | 清除 `dist/` 建置輸出資料夾（跨平台支援） |

---

## 專案目錄結構

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml        # GitHub Actions 自動建置與部署工作流
├── src/
│   ├── components/           # 共用元件（Header、NewsCard、走勢圖、討論區、彈窗）
│   ├── data/                 # 股票與新聞資料
│   ├── pages/                # 頁面元件（新聞、自選股、個股詳情、警示設定）
│   ├── types/                # TypeScript 型別定義
│   ├── App.tsx               # 應用程式主入口與狀態管理
│   ├── index.css             # Tailwind CSS v4 主題與樣式設定
│   └── main.tsx              # React DOM 掛載點
├── .env.example              # 環境變數範本（實際機密請放 .env，不會被提交）
├── .gitignore                # Git 忽略清單
├── index.html                # HTML 進入點
├── package.json              # 專案設定與套件依賴
├── tsconfig.json             # TypeScript 設定
└── vite.config.ts            # Vite 建置設定（支援相對路徑部署）
```

---

## 自動化部署上線（GitHub Actions → GitHub Pages）

本專案已內建 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，會在推送至 `main` 分支（或手動觸發）時自動執行：

1. `npm ci` 安裝鎖定套件
2. `npm run typecheck` 型別檢查
3. `npm run build` 建置靜態產物至 `dist/`（使用相對路徑 `VITE_BASE_PATH=./`，相容任何 GitHub Pages 子路徑）
4. 自動上傳並部署至 **GitHub Pages**

### 首次上線設定步驟

1. **將程式碼推送至 GitHub Repository 的 `main` 分支**：
   ```bash
   git init
   git add .
   git commit -m "chore: setup React project, GitHub Actions, and gitignore"
   git branch -M main
   git remote add origin https://github.com/<你的帳號>/<Repo名稱>.git
   git push -u origin main
   ```
2. **啟用 GitHub Pages（使用 GitHub Actions 作為來源）**：
   - 進入 GitHub Repository 頁面 → **Settings** → 左側選單 **Pages**
   - 在 **Build and deployment** → **Source** 下拉選單中選擇 **GitHub Actions**
3. **查看部署進度與網址**：
   - 前往 Repository 上方的 **Actions** 分頁，查看 **Deploy to GitHub Pages** 工作流狀態
   - 部署完成後，頁面會顯示正式上線網址（格式通常為 `https://<你的帳號>.github.io/<Repo名稱>/`）
   - 後續只要 `git push` 至 `main`，或在 Actions 頁面點擊 **Run workflow**，即可自動重新部署

---

## `.gitignore` 與隱私檔案保護

[`.gitignore`](.gitignore) 已設定忽略以下類型的檔案與資料夾，避免誤傳至版本庫：

- **套件與建置產物**：`node_modules/`、`dist/`、`build/`、`.vite/`
- **環境變數與機密憑證**：`.env`、`.env.*`（保留 `.env.example` 作為範本）、`*.pem`、`*.key`、`*.crt`、`secrets/`
- **日誌與測試報告**：`*.log`、`npm-debug.log*`、`coverage/`
- **編輯器與系統暫存檔**：`.vscode/*`（保留 `extensions.json`）、`.idea/`、`.DS_Store`、`Thumbs.db`、`*.tmp`、`*.bak`

> **提醒**：切勿將真實 API Key 或私鑰寫入 `.env.example` 或任何會被 Git 追蹤的檔案中；若未來需在建置流程注入環境變數，請於 GitHub Repository 的 **Settings → Secrets and variables → Actions** 中設定。
