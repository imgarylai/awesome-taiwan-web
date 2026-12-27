# 投稿說明

## 收錄標準

- 有開源授權。
- 解決做臺灣網站時特有的問題。
- 網頁開發者裝了或接上就能用。
- repo 存在；有發套件的話，裝得起來也匯入得了。

課程、社群清單與一般 App 作品不收。

## 用 PR 投稿

1. 在 `data/projects/` 新增一個 YAML 檔，檔名用小寫英文與連字號，例如 `tw-zip.yaml`。

   ```yaml
   name: "@simoko/tw-zip"
   repo: supra126/tw-zip
   category: address
   description: 一句繁體中文介紹，80 字以內。
   descriptionEn: One line in English, up to 120 characters.
   license: MIT
   package:
     registry: npm
     name: "@simoko/tw-zip"
   ```

2. 執行 `npm install`，再執行 `npm run readme` 更新 README。
3. 執行 `npm run health -- tw-zip`（換成你的檔名），確認套件裝得起來。這個指令會在暫存資料夾安裝並匯入套件，不執行安裝腳本。
4. 開 PR。

| 欄位 | 必填 | 說明 |
| --- | --- | --- |
| `name` | 是 | 顯示名稱 |
| `repo` | 是 | GitHub 的 `owner/name` |
| `category` | 是 | 分類代號，見 `src/catalog/categories.ts` |
| `description`、`descriptionEn` | 是 | 中文與英文各一行 |
| `license` | 是 | SPDX 代號，例如 `MIT` |
| `licenseNote` | 否 | 資料集等另有授權時的說明 |
| `demo` | 否 | 線上示範的 https 網址 |
| `package.registry` | 否 | `npm`、`packagist`、`rubygems`、`pypi` 或 `go` |
| `package.name` | 有 `package` 時必填 | 套件名稱 |
| `package.import` | `packagist`、`pypi` 必填 | 用來測試匯入的類別或模組名稱 |

星數、更新時間與程式語言由網站建置時從 GitHub 取得，不用填。

不想改檔案的話，也可以用 issue 表單投稿。

## 授權

投稿的清單內容以 [CC0 1.0](data/LICENSE) 釋出，程式碼以 [MIT](LICENSE) 授權。

## 開發

```bash
npm install
npm run sync        # 從 GitHub 抓資料，可用 GITHUB_TOKEN 提高額度
npm run dev         # 開發伺服器
npm test
npm run typecheck
npm run build       # sync 後產生 dist/
```

- `data/projects/`：每個專案一個檔案，README 與網站都由它產生。
- `data/health.json`：每日檢查的結果，由 GitHub Actions 更新，不要手改。
- `src/catalog/`：讀取資料、判斷健康狀況、產生 README。
- `scripts/`：指令入口與各套件平台的安裝檢查。

commit 訊息用繁體中文，格式依 Conventional Commits。

## 部署

Vercel 匯入 repo 後會自動辨識 Astro。請在專案設定加上環境變數 `GITHUB_TOKEN`（只需要讀取公開資料的權限），否則容易用完 GitHub API 額度。

`.github/workflows/health.yml` 每天檢查一次，並把結果 commit 到 `main`；這個 commit 會觸發 Vercel 重新建置，星數與 issue 也就跟著更新。GitHub API 出錯時建置會失敗，線上保留前一版。
