<!-- 這個檔案由 npm run readme 產生，請改 data/projects 或 src/catalog/readme.ts，不要直接編輯。 -->

# awesome-taiwan-web

做臺灣網站會用到的開源工具和資料，以 JavaScript 與 TypeScript 套件為主。

Open-source tools and data for building websites in Taiwan.

- [金流](#金流)
- [電子發票](#電子發票)
- [表單驗證](#表單驗證)
- [地址與郵遞區號](#地址與郵遞區號)
- [銀行代碼](#銀行代碼)
- [日期與工作日](#日期與工作日)
- [物流](#物流)
- [登入與身分](#登入與身分)
- [簡訊通知](#簡訊通知)
- [公共資料](#公共資料)
- [其他](#其他)

## 金流

- **[@paid-tw/payment](https://github.com/paid-tw/payment)** `JS/TS`<br>
  一套共用介面串接綠界、藍新、PAYUNi 與 LINE Pay，換金流商不必重寫結帳邏輯。<br>
  One TypeScript interface for Taiwan payment gateways (ECPay, NewebPay, PAYUNi, LINE Pay).<br>
  授權：MIT · [npm](https://www.npmjs.com/package/@paid-tw/payment)
- **[laravel-newebpay](https://github.com/ycs77/laravel-newebpay)**<br>
  在 Laravel 串接藍新金流：多功能收款、交易查詢、退款與信用卡定期定額。<br>
  NewebPay integration for Laravel, covering checkout, queries, refunds and recurring charges.<br>
  授權：MIT · [Packagist](https://packagist.org/packages/ycs77/laravel-newebpay)

## 電子發票

- **[@paid-tw/einvoice](https://github.com/paid-tw/einvoice)** `JS/TS`<br>
  開立、作廢、折讓與查詢電子發票，支援綠界、ezPay、Amego 等加值中心。<br>
  Issue, void and query Taiwan e-invoices through one interface across multiple providers.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/@paid-tw/einvoice)

## 表單驗證

- **[taiwan-id-validator](https://github.com/enylin/taiwan-id-validator)** `JS/TS`<br>
  驗證身分證字號、統一證號、統一編號、自然人憑證條碼，以及發票手機條碼與捐贈碼。<br>
  Zero-dependency validators for Taiwan national IDs, business numbers and e-invoice codes.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/taiwan-id-validator)
- **[taiwan-validator](https://github.com/imgarylai/taiwan-validator)** `JS/TS` `本站維護者的專案`<br>
  驗證身分證字號、居留證、統一編號、手機、車牌、發票載具等號碼，部分可解析出性別與地區。<br>
  Validate and parse Taiwan IDs, business numbers, phone numbers, plates and e-invoice carriers.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/taiwan-validator) · [線上示範](https://laigary.com/labs/taiwan-validator)
- **[@paid-tw/ubn](https://github.com/paid-tw/tw-ubn)** `JS/TS`<br>
  結帳時輸入統一編號，自動帶出公司抬頭；資料每日更新，查詢服務部署在自己的 Cloudflare。<br>
  Look up a company title from its Taiwan business number, backed by a daily open dataset you host.<br>
  授權：MIT（資料集另依政府資料開放授權條款第 1 版，使用時須標示出處） · [npm](https://www.npmjs.com/package/@paid-tw/ubn)

## 地址與郵遞區號

- **[tw-address-tools](https://github.com/chiakich/tw-address-tools)** `JS/TS`<br>
  從使用者貼上的整串地址查出郵遞區號，也能翻成英文地址，全部在瀏覽器端完成。<br>
  Fuzzy zip code lookup and English translation for raw Taiwan address strings, client-side.<br>
  授權：MIT（內含的地址資料來自中華郵政，依其 3+3 郵遞區號公開授權聲明散布） · [npm](https://www.npmjs.com/package/tw-address-tools) · [線上示範](https://zipcode.chiaki.ch/)
- **[@simoko/tw-zip](https://github.com/supra126/tw-zip)** `JS/TS`<br>
  查詢 3 碼與 6 碼郵遞區號，附 React、Vue、Svelte、SolidJS、Angular 的連動選單支援。<br>
  3- and 6-digit Taiwan postal code lookup with bindings for the major front-end frameworks.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/@simoko/tw-zip) · [線上示範](https://supra126.github.io/tw-zip/react/)
- **[use-tw-zipcode](https://github.com/imgarylai/use-tw-zipcode)** `JS/TS` `本站維護者的專案`<br>
  做縣市、行政區連動選單的 React Hook，選完自動得到郵遞區號，樣式由你決定。<br>
  Headless React hook for city and district selects that resolves the Taiwan zip code.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/use-tw-zipcode) · [線上示範](https://laigary.com/labs/use-tw-zipcode)
- **[twzipcode](https://github.com/recca0120/twzipcode)**<br>
  把臺灣地址正規化，拆出縣市、鄉鎮市區與 3 碼、5 碼郵遞區號的 PHP 套件。<br>
  PHP library that normalizes Taiwan addresses and extracts county, district and zip code.<br>
  授權：MIT · [Packagist](https://packagist.org/packages/recca0120/twzipcode)

## 銀行代碼

- **[@joelincc/tw-bank-codes](https://github.com/joepspsps2/tw-bank-codes)** `JS/TS`<br>
  用 3 碼銀行代碼與 4 碼分行代碼查名稱，資料來自財金公司開放資料並標明日期。<br>
  Taiwan bank and branch code lookup built from dated official open data.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/@joelincc/tw-bank-codes)

## 日期與工作日

- **[taiwan-calendar](https://github.com/imgarylai/taiwan-calendar)** `JS/TS` `本站維護者的專案`<br>
  依政府行政機關辦公日曆判斷某天是否上班、計算工作日，並處理期限遇假日順延。<br>
  Workday lookup and arithmetic based on Taiwan's official government office calendar.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/taiwan-calendar)
- **[@joelincc/tw-roc-date](https://github.com/joepspsps2/tw-roc-date)** `JS/TS`<br>
  讀懂各種民國日期寫法、輸出申報用格式，並正確算出「臺北的今天」。<br>
  Parse and format ROC (Minguo) dates, with Taipei-aware "today" and safe month arithmetic.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/@joelincc/tw-roc-date)

## 物流

- **[@carllee1983/ecpay-logistics](https://github.com/CarlLee1983/ecpay-logistics-node)** `JS/TS`<br>
  串接綠界物流：超商取貨、黑貓與郵局宅配、門市電子地圖、託運單列印。非官方 SDK。<br>
  Unofficial ECPay Logistics SDK for store pickup, home delivery, store maps and waybills.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/@carllee1983/ecpay-logistics)

## 登入與身分

- **[@biglup/twdiw-verify](https://github.com/Biglup/twdiw-verify)** `JS/TS`<br>
  在自己的伺服器驗證數位憑證皮夾出示的憑證，不必連外部服務。目前是 0.1 早期版本。<br>
  Verify Taiwan Digital Identity Wallet credentials and presentations offline. Early 0.1 release.<br>
  授權：Apache-2.0 · [npm](https://www.npmjs.com/package/@biglup/twdiw-verify)
- **[omniauth-line](https://github.com/kazasiki/omniauth-line)**<br>
  在 Rails 等 Ruby 網站加上 LINE 登入的 OmniAuth 策略，支援 LINE Login v2.1。<br>
  OmniAuth strategy that adds LINE Login v2.1 to Rails and other Ruby web apps.<br>
  授權：MIT · [RubyGems](https://rubygems.org/gems/omniauth-line)

## 簡訊通知

- **[go-mitake](https://github.com/minchao/go-mitake)**<br>
  三竹簡訊 v2 API 的 Go 套件，可發送簡訊、查詢餘額與發送狀態。<br>
  Go client for the Mitake SMS v2 API, including balance and delivery status queries.<br>
  授權：MIT · [Go](https://pkg.go.dev/github.com/minchao/go-mitake/v2)
- **[laravel-notification-mitake](https://github.com/natsumework/laravel-notification-mitake)**<br>
  讓 Laravel 的通知功能透過三竹簡訊發送。非官方套件。<br>
  Unofficial Laravel notification channel that sends SMS through Mitake.<br>
  授權：MIT · [Packagist](https://packagist.org/packages/natsumework/laravel-notification-mitake)

## 公共資料

- **[taiwan-legal-institutions](https://github.com/imgarylai/taiwan-legal-institutions)** `JS/TS` `本站維護者的專案`<br>
  法院、檢察署、調解委員會、監獄等機關的名稱、地址與電話，每筆附官方出處與查證日期。<br>
  Names, addresses and phone numbers of Taiwan's legal institutions, each with a cited source.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/taiwan-legal-institutions)

## 其他

- **[@paid-tw/simpany-labor-reward](https://github.com/paid-tw/simpany-labor-reward)** `JS/TS`<br>
  開立、查詢與作廢勞務報酬單，並計算代扣所得稅與二代健保補充保費。非官方 SDK。<br>
  Unofficial SDK for issuing Taiwan labor-remuneration statements via Simpany.<br>
  授權：MIT · [npm](https://www.npmjs.com/package/@paid-tw/simpany-labor-reward)

## 參與

- 推薦專案：[填表單](https://github.com/imgarylai/awesome-taiwan-web/issues/new?template=submit.yml)，或照[投稿說明](CONTRIBUTING.md)新增一個 YAML 檔並開 PR。
- 許願：[寫下你希望有人做的套件](https://github.com/imgarylai/awesome-taiwan-web/issues/new?template=wish.yml)。

本清單由 [Gary Lai](https://github.com/imgarylai) 維護。維護者自己的專案用同一套標準，並標示「本站維護者的專案」。

## 授權

清單內容（`data/` 與本文件）以 [CC0 1.0](data/LICENSE) 釋出，程式碼以 [MIT](LICENSE) 授權。收錄的專案各有自己的授權，見每筆標示。
