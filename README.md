# Lean

以 AstroPaper、Astro 與 Sveltia CMS 為基礎的網站專案。

- 正式工作目錄：`/Users/lordmi/Documents/Works_Web`
- 網站內容規劃：[填寫清單](docs/網站內容清單.md)
- AstroPaper 原始說明：[上游 README](docs/AstroPaper-README.md)
- 套件名稱：`lean`；相依套件與版本沿用已驗收的 lockfile。

## 開發

使用 Node.js 24 LTS 與隨附的 npm。`.nvmrc` 指定本機與建置使用的版本；使用 nvm 時可先執行 `nvm install`。

```sh
npm ci
npm run dev
npm run build
node scripts/check-publish-validation.mjs
```

本機開發伺服器只供程式預覽。Sveltia 設定指向下述遠端預覽分支，登入後儲存文章會寫入 GitHub，並可能觸發既有 Preview 建置。

## 來源與目前狀態

- GitHub：`https://github.com/seisyuku/brand-site-cms-poc`
- 驗收基準：`07d586cf9db0b84f91652119f95088f3de40e638`
- Works_Web 的 GitHub Actions、Cloudflare Pages 預覽及 Sveltia 寫入分支：`codex/Works_Web-setup`。
- `.pages.yml`、所有文章與圖片均保留；網站品牌為 LordMi Works（米的商業現場）。
- Cloudflare Pages 專案：`brand-site-cms-t09-preview`。預覽建置使用 `.nvmrc` 的 Node.js 版本，輸出 `dist`。
- Netlify 是舊驗收分支的備援。正式網域為 `works.lordmi.com`。

未來文章在發布時間到達後，需要重新建置才會出現；目前沒有排程服務。

## 文章分類與聯絡方式

在 Sveltia 的 Tags 欄位加入一個主分類：商業事件、市佔格局、資安漏洞或模型發布。其他標籤可用來標記公司、產品或產業。如果已有多個主分類名稱，以欄位中第一個為主。沒有主分類的文章仍會出現在全部文章和搜尋中。

聯絡區使用 `src/config.ts` 的 Facebook 與 LinkedIn 設定。填入公開網址並將該項 `active` 設為 `true` 即可顯示連結。

## 搬移保留

舊驗收目錄 `/Users/lordmi/Downloads/brand-site-publish-validation-P0UPaj` 保留為搬移前副本；後續開發請以本專案目錄為準，避免兩邊同時修改。

搬移紀錄與驗證輸出位於 `/Users/lordmi/Downloads/Lean-migration-2026-11-08/`。保留既有 LICENSE 與上游說明。

## 透過 Sveltia 發布單篇文章

1. 到 [後台](https://codex-works-web-setup.brand-site-cms-t09-preview.pages.dev/admin/) 編輯文章，填妥標題、摘要與網址。取消草稿後儲存，文章會出現在公開的預覽站。
2. 等預覽更新，開啟 [發布清單](https://codex-works-web-setup.brand-site-cms-t09-preview.pages.dev/admin/publish/)，預覽要上線的文章和配圖，確認後複製該篇發布碼。
3. 以儲存庫擁有者身分在 Sveltia 打開「確認發布」的「發布一篇文章」，用新碼取代舊碼，儲存一次即核准上線。發布碼由 slug 和預覽提交版本組成，沒有登入權限。
4. 查看 [發布進度](https://github.com/seisyuku/brand-site-cms-poc/actions?query=workflow%3A%22Publish+approved+article%22)。若預覽分支已有新提交，請重新整理清單、再次核對後使用新碼。每次儲存後等上次發布結束再進行下一篇。

測試、草稿及未到期的文章不會出現在清單。排程到期後仍需重新建置預覽。更新已發布的文章也要重新核准。將文章改為草稿不會自動下架既有正式版本。圖片請用 public/assets，若要更新同名圖片，請用新檔名上傳，避免影響其他文章。

## 維護與回復

Sveltia 僅寫入 `codex/Works_Web-setup`。工作流程僅處理單獨儲存的 `editorial/publish.json`，先檢查上一版 Cloudflare 預覽成功，再以最新 `codex/works-production` 為基礎帶入文章、引用的本機圖片及發布清單。只有正式建置通過才會快轉推送。正式專案 lordmi-works 接手部署，管理頁與測試內容不會上線。部署失敗時先核對 Actions 與 Cloudflare 上的提交，避免誤以為已上線。需要回復時，在正式分支 revert 對應的 Publish 提交，建置確認後推送。不要整支合併預覽分支，以免覆蓋正式發布清單。

使用 .nvmrc 與 npm ci。預覽使用 npm run build 和 node scripts/check-publish-validation.mjs。正式驗證使用 npm run build:production。兩者共用 dist，切換前需重新建置。
