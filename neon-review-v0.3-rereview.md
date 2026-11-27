依據版式規格 [neon-review-v0.3-layout.md](file:///home/hatch/workspace/taiwan-enrollment-demo/neon-review-v0.3-layout.md)、渲染圖 [ncyu-v03-check-1.png](file:///tmp/ncyu-v03-check-1.png)、文字層 [ncyu-v03-check.txt](file:///tmp/ncyu-v03-check.txt) 與資料檔 [students-import.json](file:///home/hatch/workspace/taiwan-enrollment-demo/output/students-import.json)（`ncyu` 筆）完成 v0.3 複核，結果如下：

### 1. 逐項核對表

| 核對項目 | 判定 | 證據 |
| --- | --- | --- |
| **標題四行（字級層級、置中）** | **符合** | 四行均純黑水平置中且無分隔線，依序呈現中文校名（25 pt Bold）→ 英文校名（13.5 pt）→ `在學證明書`（17 pt Bold）→ `Student Status Certificate`（13.5 pt），與規格第 2 節層級一致且校名中英文與 JSON 一致。 |
| **右上角日期（位置、雙行標籤、斜線格式）** | **符合** | 位於標題區下方右側（左起約頁寬 64%）、略高於首欄，左側 `日期：`／`Date :` 上下堆疊且冒號垂直對齊，右側核發日期採單行西元斜線格式、與 `日期：` 切齊且與 JSON 一致。 |
| **7 個欄位順序與中英標籤寫法** | **符合** | 依規格第 10 節移除身分證字號，無框線無底色，依序為 `學號：`／`Student ID :`、`姓 名：`（含字間空白）／`Name :`、`出生日期：`／`Date of Birth :`、`學制：`／`Degree :`、`系所：`／`Department :`、`年級：`／`Grade :`、`學年學期：`／`Semester :`，7 欄之學生資料（含中英文姓名、學號、出生日期、學制、系所、年級、學年學期）經換算後全數與 JSON 一致。 |
| **值的位置與對齊** | **符合** | 所有數值欄統一左對齊於 `x = 180 pt`（規格建議 175–185 pt）；雙語欄（姓名、學制、系所、學年學期）上對上、下對下對齊且長英文系名未溢位，單值欄（學號、出生日期、年級）視覺上垂直置中於兩行標籤之間。 |
| **底部證明句（中英兩行、校名縮寫）** | **部分符合** | 中英兩行文案與校名縮寫（`NCYU`）完全符合規格第 5 節，但英文句起點設於 `x = 30 pt`，較正文標籤、中文證明句與頁尾免責聲明共同的左邊界（`x = 50 pt`）明顯向左突出，在渲染圖與文字層皆顯突兀，且未啟用長校名自動換行。 |
| **浮水印與頁尾免責聲明** | **符合** | 無校徽、校印、簽名或驗證碼；保留低不透明度斜向文字浮水印與置中水平浮水印（`SAMPLE 樣本僅供開發測試`），頁尾為紅色雙語小字（9 pt／7 pt）並維持開發測試樣本安全措辭。 |
| **行距留白** | **符合** | A4 直式單頁，上邊界約 52 pt、左右主邊界 50 pt、欄內行距 15 pt、欄間步距 52 pt、標題至日期及末欄至證明句之區塊間距均落於規格第 1、8 節建議範圍內，整體留白寬裕無重疊。 |

---

### 2. 「必須改」清單

1. **底部英文證明句左緣突出且未支援自動換行**
   - **檔案**：[generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js#L60-L62)
   - **位置**：第 62 行繪製英文證明句處（並受第 42 行共用函式預設 `lineBreak: false` 影響）。
   - **應改成什麼**：將英文證明句的起始 `x` 座標由 `30` 改為 `50`、`width` 由 `width - 60` 改為 `width - 100` 以對齊全頁統一左邊界，並明確傳入 `lineBreak: true` 以支援較長校名自動換行；若要呈現規格第 5 節所述的中文公文段首縮排，則可將第 60 行中文句略向右縮排，而非讓第 62 行英文句突入左邊界。

---

### 3. 「建議改」清單（可留至 v0.4）

1. **中文校名字距加寬**：[generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js#L43) 目前 `characterSpacing: 2` 視覺效果較不明顯，可調大至約 `5–6` 以更貼近規格第 2 節「字距明顯拉寬」的視覺焦點。
2. **標題第 2→3 行間距微調**：[generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js#L44-L45) 第 2 行與第 3 行視覺空隙略寬於規格建議的 `6–8 pt`，可將第 3 行 `y` 座標略為上移 2–4 pt 強化中英組群節奏。
3. **右上角日期單數位補零規格統一**：[displayFields.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/displayFields.js#L2-L6) 的 `slashDate` 固定補零為 `YYYY/MM/DD`（符合出生日期），若核發日期遇到單數位月／日會與規格第 3 節 `[YYYY/M/D]` 有細微差異，可於 v0.4 區分補零參數或於規格統一為 `YYYY/MM/DD`。
4. **年級換算涵蓋高年級博士生**：[displayFields.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/displayFields.js#L14) 目前僅對應 `一二三四`，未來若納入五至七年級資料會轉出 `0`，建議改為完整對應表並附防呆檢核。

---

### 4. 結論

建議在修正底部英文證明句的左對齊（`x = 50`）與自動換行設定並重新產出確認後，即可交付 v0.3。
