總結論：通過

---

## 要點 1：示意框確實刪了

**結論：符合**

- **版本確認**：[package.json](file:///home/hatch/workspace/taiwan-enrollment-demo/package.json#L3) 與 [package-lock.json](file:///home/hatch/workspace/taiwan-enrollment-demo/package-lock.json#L3) 版本號皆為 `0.5.0`。
- **程式碼與設定檔檢查**：
  - 檢查 [src/generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js) 全文，原 v0.4.0 繪製中央空框與灰字的程式碼已完全刪除；執行 `grep -rnE '校印|示意|rect\(|stroke|strokeColor|lineWidth|#BBBBBB|#888888'`（排除 `node_modules`、`templates-reference`、`output`、歷史複核紀錄與 `package-lock.json`）：
    - [src/generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js) 與 `src/`、`config/`、`generate.js` 皆為 **0 命中**。
    - 專案內僅 [verify.js](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.js#L75)（斷言「校印（示意）」為 0 次）與 [README.md](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md#L5-L102)（說明已於 v0.5.0 移除）提及該字樣，無任何殘留示意框繪製邏輯。
- **PDF 輸出檢查（全部 12 份 `output/enrollment-*.pdf`）**：
  - 逐份執行 `pdftotext -raw` 檢索「校印（示意）」：**0 次**（12/12 份皆為 0 次）；擴大檢索 `校印|示意|印章` 亦為 **0 次**（12/12 份皆 0 次）。
  - 解壓全部 12 份 PDF 之頁面內容串流（`/Contents`）稽核繪圖運算子與色碼：
    - 向量路徑／矩形／描邊／線寬運算子（`re`、`m`、`l`、`S`、`s`、`f`、`B`、`w`）：**0 次**（12/12 份皆 0 次）。
    - 串流內僅存在文字排版運算子（`BT`、`ET`、`TJ`、`Tc`、`Tf`、`Tm`、`cm`、`cs`、`q`、`Q`、`scn`）與兩種顏色（`#000000` 黑字與 `#aa2222` 紅字），**0 次**出現灰色色碼。

---

## 要點 2：頁尾聲明還在

**結論：符合**

- **程式碼與學校設定檢查**：
  - [src/generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js#L58-L59) 兩行頁尾程式碼完整保留且參數一致：
    - 中文頁尾（第 58 行）：`doc.fillColor('#aa2222').fontSize(9).text(school.footerDisclaimer,50,711,{width:width-100});`（字級 `9pt`、顏色 `#aa2222`、`y=711`）。
    - 英文頁尾（第 59 行）：`doc.fontSize(7).text('For academic system development only. This sample is not an official certificate.',50,728,{width:width-100});`（字級 `7pt`、沿用 `#aa2222`、`y=728`）。
  - [config/schools.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/schools.json) 內 5 所學校之 `footerDisclaimer` 均為完整字串「本文件為教務系統開發測試樣本，非正式證明文件」（5/5 校完整）。
- **PDF 輸出檢查（全部 12 份）**：
  - 逐份執行 `pdftotext -raw`、`pdftotext -layout` 與 `pdftotext -bbox` 驗證：
    - 中文頁尾「本文件為教務系統開發測試樣本，非正式證明文件」：**12/12 份各命中 1 次**，文字完整無缺，位於 `yMin=711.0`。
    - 英文頁尾「For academic system development only. This sample is not an official certificate.」：**12/12 份各命中 1 次**，文字完整無缺，位於 `yMin=728.0`。

---

## 要點 3：沒有出現真章或圖片

**結論：符合**

- **全專案圖片與程式碼引用檢查**：
  - 執行 `find . -path ./node_modules -prune -o -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.svg' -o -iname '*.gif' -o -iname '*.webp' -o -iname '*.bmp' \) -print`：
    - 排除 `templates-reference/` 後，專案內圖片檔案為 **0 檔**。
    - 註：`templates-reference/` 內含 `apcs-1.png`、`danshui-1.png`、`haiching-1.png`（及對應參考 PDF），均為歷史參考模板檔、非輸出檔案；全專案程式碼對 `templates-reference` 引用為 **0 命中**。
  - 全專案程式碼與設定檔（排除 `node_modules`、`templates-reference`、`output`）執行 `grep` 檢索 `.png`、`.jpg`、`.jpeg`、`.svg`、`image(`、`drawImage`、`.image(`：**0 命中**。
- **12 份輸出 PDF 圖片／真章／查驗內容檢查**：
  - 逐份執行 `pdfimages -list`：內嵌圖片 **0 張**（12/12 份皆為 0 張）。
  - 二進位檢查 `/Subtype /Image` 與 `/XObject`：**0 次**（12/12 份皆 0 次）；頁面內容串流 `Do`／`BI` 指令與向量路徑指令皆為 **0 次**，確認無任何校徽、校印、校長簽名複製品。
  - 逐份以 `pdftotext -raw` 檢索 QR Code、驗證碼、查驗網址（正則 `https?://|www\.|QR|驗證碼|查驗網址|查驗|verify|barcode`）：**0 次**（12/12 份皆 0 次）；舊浮水印 `SAMPLE`／`樣本僅供開發測試` 亦為 **0 次**（12/12 份皆 0 次）。

---

## 要點 4：版式未壞

**結論：符合**

- **頁面規格（`pdfinfo`）**：**12/12 份** 皆為單頁 A4 直式（`Pages: 1`、`Page size: 595.28 x 841.89 pts (A4)`）。
- **七欄順序與右上角日期（`pdftotext -layout` / `-bbox`）**：
  - 七欄順序皆依「學號 → 姓名 → 出生日期 → 學制 → 系所 → 年級 → 學年學期」排列：**12/12 份符合**。
  - 右上角日期 `2026/11/27`：**12/12 份** 座標一致位於 `xMin=435.0, yMin=202.0`，與左側 `日期：`（`x=380, y=202`）／`Date :`（`x=380, y=217`）正常對齊。
- **字體與缺字／亂碼（`pdffonts` + `fontkit`）**：
  - `pdffonts` 確認 **12/12 份** 皆正確嵌入 `NotoSansCJKtc-Regular` 與 `NotoSansCJKtc-Bold`（CID Type 0C、Identity-H、嵌入子集）。
  - 以 `fontkit` 獨立檢查全部 12 份 PDF 擷取字元：`NotoSansCJKtc-Regular` 缺字 **0 個**、`NotoSansCJKtc-Bold` 缺字 **0 個**；替換字元與異常符號（`\uFFFD`、`\u25A1`、`\u25A0`、`.notdef`）**0 命中**。
- **與 [students-import.json](file:///home/hatch/workspace/taiwan-enrollment-demo/output/students-import.json) 對應**：
  - 輸出目錄 12 份 PDF 與 JSON 內 12 筆學生資料 **12/12 一一對應**（涵蓋五校：ntu 3 份、ncku 3 份、nthu 2 份、nycu 2 份、ncyu 2 份；姓名／學號／證明編號皆 12/12 唯一不重複）。
  - 逐份核對 PDF 顯示內容與 JSON 欄位（學號、中英文姓名、出生日期轉換為 `YYYY/MM/DD`、中英文學制、中英文系所、年級數字、中英文學年學期、核發日期及對應校名／縮寫證明句）：**12/12 份完全一致**，且證明編號、入學／畢業日、在學狀態、核發單位／地點與身分證字號均未外洩至 PDF（**0 命中**）。
  - 另獨立執行 `node verify.js`（唯讀）：**12/12 份 ALL PASS**。
- **刪除空框後中央區域檢查**：
  - 七欄起點依 `y = 245 + index * 52` 等距排列（`245, 297, 349, 401, 453, 505, 557`），原空框區域（`y=375..398`）位於第 3 列「出生日期」（數值區塊 `y=356.5..373.9`）與第 4 列「學制」（數值區塊 `y=401.0..431.2`）之間。移除後該區留白為 `27.1pt`，與其餘相鄰列行距一致，無空白異常、無文字重疊、無版面塌陷。

---

## 必須改清單

無

---

## 建議改清單

1. **同步更新文件內殘留的舊版號文字**：[README.md](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md#L27)（`再驗證 v0.4.0`）與 [README.md](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md#L86)（`## v0.4.0 版式與模板差異`）仍標示 `v0.4.0`，建議一併更新為 `v0.5.0`。
2. **強化驗證腳本防回歸檢查（選用）**：[verify.js](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.js) 目前已檢查「校印（示意）」文字為 0 次，後續可視需求補充檢查 PDF 內 `/Subtype /Image` 為 0 次，以自動化防止誤引入圖片或印章。
3. **舊相容設定檔清理（選用）**：[config/school.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/school.json#L8) 仍保留歷史欄位 `"watermarkText": "SAMPLE 樣本僅供開發測試"`（程式碼未讀取，僅作歷史參考），可維持不變或於後續主版本一併移除。

---

## 版式檢查結果

**全部 12 份 PDF 版式正常，未見異常。**

- **座標與邊界統計（12/12 份）**：全部內容均落於頁邊界內（`x` 範圍 `50.0–492.5pt`，小於 A4 內容右界 `545.28pt`；最底部英文頁尾 `yMax=738.1pt`，小於頁高 `841.89pt`），即使是最長英文系名（`Department of Computer Science and Information Engineering`，`xMax=486.0pt`）亦單行完整呈現、未超界或折行擠壓下方欄位。
- **視覺渲染抽查**：透過 `pdftoppm -png -r 150` 渲染至暫存目錄並人工目視檢視 **樣本 A（國立嘉義大學，含最長英文系名）** 與 **樣本 B（國立臺灣大學）**：
  - 頂部四行中英文標題居中清晰、層級分明。
  - 右上角雙語日期與 `2026/11/27` 位置平齊。
  - 七欄雙語正文縱向節奏均勻，原中央「校印（示意）」空框處已恢復乾淨留白，第 3 列「出生日期」與第 4 列「學制」之間視覺間距與其餘各列完全一致，無殘留框線、無文字重疊或塌陷。
  - 底部中英文證明句與紅色中英文免責頁尾（`y=711` / `y=728`）清晰完整，整體頁面乾淨無印章、無圖片、無查驗碼。
