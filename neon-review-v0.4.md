## 總結論

**通過**（[package.json](file:///home/hatch/workspace/taiwan-enrollment-demo/package.json#L3) 版本號為 `0.4.0`，[README.md](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md#L1-L5)、[src/generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js)、[verify.js](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.js) 與全部 12 份輸出 PDF 均符合 v0.4 宣稱改動）。

---

## 要點 1：斜向 SAMPLE 大水印與水平同文行已移除

**結論：符合**

- **程式碼檢查**：
  - [src/generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js) 全文檢索 `rotate`、`watermark`、`SAMPLE`、`樣本僅供開發測試`、`680` 皆為 **0 命中**，已完全移除斜向旋轉浮水印與 `y=680` 水平同文行。
  - [verify.js](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.js#L73-L74) 已加入斷言，確認每份 PDF 原文皆不得出現 `SAMPLE` 或 `樣本僅供開發測試`。
  - [README.md](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md#L5) 與 [v0.4.0 版式與模板差異](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md#L84-L100) 說明與實作一致。
- **PDF 輸出檢查**：
  - 以 `pdftotext -layout` 抽查 **樣本 A（國立嘉義大學）** 與 **樣本 B（國立成功大學）**，皆未見任何斜向或水平浮水印文字。
  - 對全部 12 份 PDF 的既有 `.pdf.txt`、`.pdf.raw.txt` 以及另行以 `pdftotext -layout` 擷取至 `/tmp` 的文字檔執行 `grep`：`SAMPLE` 與 `樣本僅供開發測試` 皆為 **檢查通過，0 命中**（12/12 份皆為 0 次）；不分大小寫檢索 `sample` 排除頁尾固定英文句 `This sample is not an official certificate.` 後亦為 **0 命中**。

---

## 要點 2：頁尾中英文免責聲明完整保留

**結論：符合**

- **程式碼檢查**：
  - [src/generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js#L63-L64)：
    - 中文行：`doc.fillColor('#aa2222').fontSize(9).text(school.footerDisclaimer,50,711,{width:width-100});`（9pt、`#aa2222`、`y=711`）。
    - 英文行：`doc.fontSize(7).text('For academic system development only. This sample is not an official certificate.',50,728,{width:width-100});`（7pt、沿用 `#aa2222`、`y=728`）。
  - [config/schools.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/schools.json) 內五所學校的 `footerDisclaimer` 均為完整字串「本文件為教務系統開發測試樣本，非正式證明文件」，一字未少。
  - [verify.js](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.js#L57-L62) 已將中英文頁尾原文納入自動驗證。
- **PDF 輸出檢查**：
  - 抽查 **樣本 A（國立嘉義大學）** 與 **樣本 B（國立成功大學）** 之 `pdftotext -layout` 結果，兩者底部皆完整出現中文「本文件為教務系統開發測試樣本，非正式證明文件」與英文「For academic system development only. This sample is not an official certificate.」，且座標分別位於 `y=711` 與 `y=728`。
  - 全部 12 份 PDF 統計：中文頁尾 **12/12 份各命中 1 次**，英文頁尾 **12/12 份各命中 1 次**。

---

## 要點 3：無真章或校徽複製品，僅留淡色空框與「校印（示意）」

**結論：符合**

- **程式碼檢查**：
  - [src/generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js#L38-L41)：
    - 空框：`doc.lineWidth(0.5).strokeColor('#BBBBBB').rect((width - 110) / 2, 375, 110, 23).stroke();`（淡灰 `#BBBBBB`、`0.5pt`、水平置中 `110×23pt`）。
    - 框內文字：`doc.font('TC').fontSize(10).fillColor('#888888').text('校印（示意）', (width - 110) / 2, 380, { width: 110, align: 'center', lineBreak: false });`（10pt 灰字「校印（示意）」）。
  - 全專案程式碼（`src/`、[generate.js](file:///home/hatch/workspace/taiwan-enrollment-demo/generate.js)、[verify.js](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.js)、`config/`）檢索 `.png`、`.jpg`、`.jpeg`、`.svg`、`image(`、`drawImage`、`templates-reference`，結果皆為 **檢查通過，0 命中**；專案內無複製或引用嘉義大學校徽、校印、校長簽名或任何外部圖片檔案。
- **PDF 輸出檢查**：
  - 抽查 **樣本 A（國立嘉義大學）** 與 **樣本 B（國立成功大學）**，中央皆僅見「校印（示意）」字樣（`xMin=267.64..xMax=327.64` 水平置中於 A4 頁面，`y=380`）。
  - 全部 12 份 PDF 統計：「校印（示意）」**12/12 份各命中 1 次**；二進位層級檢查 `/Subtype /Image` 圖片物件為 **檢查通過，0 命中**（12/12 份皆無嵌入圖片）。

---

## 必須改清單

無

---

## 建議改清單

1. **清理未使用的舊設定欄位**：[config/schools.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/schools.json)（5 校設定，第 9、97、185、273、361 行）仍殘留已不再被渲染器讀取的 `"watermarkText": "SAMPLE 樣本僅供開發測試"`，建議於後續版本移除以避免誤解。
2. **微調文件用語**：[README.md](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md#L45) 句尾仍提及「浮水印與頁尾免責聲明排除」，因 v0.4.0 已移除浮水印，建議同步改為「校印示意與頁尾免責聲明排除」。
3. **示意框垂直間距可再視需求微調**：中央空框（`y=375..398`）位於「出生日期」列與「學制」列之間，雖未重疊文字，但與相鄰列外框間距較緊（約 1–3pt）；若後續需增加留白，可視實際視覺檢視結果微調高度或位置。

---

## 版式檢查結果

**版式未見異常。**

- **頁面規格**：全部 12 份 PDF 經 `pdfinfo` 確認皆為單頁 A4 直式（`595.28 × 841.89 pts`、`Pages: 1`）。
- **標題與日期**：樣本 A（國立嘉義大學）、樣本 B（國立成功大學）與其餘抽檢檔案之四行中英文標題皆水平置中，右上角雙語日期標籤（`日期：`／`Date :`）與 `YYYY/MM/DD` 核發日期對齊正常。
- **欄位順序與對齊**：七欄雙語正文依序為「學號 → 姓名 → 出生日期 → 學制 → 系所 → 年級 → 學年學期」，數值統一自 `x=180pt` 起排，長英文系名未超出頁緣，且與中央「校印（示意）」空框無文字重疊；未出現身分證字號、QR Code、驗證碼或查驗網址（全部 12 份 `grep` 為 **0 命中**）。
- **證明句與頁尾**：底部中文證明句「茲證明上述學生該學期在本校就讀」與對應各校縮寫之英文證明句位置與格式正常，下方接著中英文紅色免責頁尾。
