## 總體結論

**v0.2 目前暫不建議直接交付，須先修正以下 4 項「必須改」問題後再交付。**  
核心資料結構（9 碼學號、系所代碼、學制／年級／入學年／預計畢業年自洽性、證明編號字頭與 6 位序號、PDF 與 JSON 一一對應、安全邊界浮水印與頁尾）皆已通過驗證且無簡體字殘留；但在**台灣教務用詞一致性**（README 標題殘留「在學證明」與「匯入」）、**姓名品質與死迴圈風險**（姓名池僅 20 名且含單字名導致產出「鄭庭」、重複「志明」及累積 400 筆死迴圈）、**違禁字檢查覆蓋率**與 **`verify.js` 驗證盲點**上有明確缺陷，必須在 v0.2 收尾前補齊。

---

## 必須改的清單

1. **移除殘留之大陸教務用語「在學證明」並統一「匯入」用詞**
   - **檔案路徑**：[README.md](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md#L1)、[README.md](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md#L48-L50)、[generate.js](file:///home/hatch/workspace/taiwan-enrollment-demo/generate.js#L27)
   - **欄位／函式**：`README.md` H1 標題與「匯入 JSON」章節、`generate.js` `main()` 錯誤訊息
   - **現況**：PDF 與設定檔已正確使用「在學證明書」，但 `README.md` 第 1 行仍寫 `# 在學證明書 PDF 生成器 v0.2`（「在學證明」為大陸用語，台灣大專校院一律稱「在學證明／在學證明書」）；另 `README.md` 第 48、50 行與 `generate.js` 第 27 行使用「匯入 JSON」「匯入資料」，與 [verify.js](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.js#L10) 所用的台灣慣用語「匯入資料」不一致。
   - **應改成什麼**：`README.md` 第 1 行改為 `# 在學證明書 PDF 生成器 v0.2`；全專案文件與錯誤訊息將「匯入」統一改為「匯入」。

2. **擴充姓名池、移除不自然單字名，並修正 `generate.js` 姓名去重的無限迴圈風險**
   - **檔案路徑**：[src/randomStudent.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/randomStudent.js#L23)、[generate.js](file:///home/hatch/workspace/taiwan-enrollment-demo/generate.js#L41)
   - **欄位／函式**：`randomStudent()` 第 23 行姓名組合、`generate.js` `main()` 第 41 行 `do...while` 迴圈
   - **現況**：
     - 名字池僅 20 個（`20 姓 × 20 名 = 400` 種組合），且含 `'明'`, `'安'`, `'庭'` 三個單字名（佔比高達 15%）。現有 8 筆樣本中已出現不自然的單字名 `鄭庭`（`D15203050`），且 8 筆中「志明」重複出現 2 次（`許志明`、`謝志明`，佔 25%）；另外池中組合亦可能產出 `吳明`（無名諧音）等不自然姓名。
     - `generate.js` 第 41 行在 `do...while` 中要求新學生避開所有既有 `name`，卻**未設最大重試次數上限**；一旦 `output/students-import.json` 累積達 400 筆，程式將直接卡死於無限迴圈。
   - **應改成什麼**：移除不自然的單字名 `'庭'`、`'明'`、`'安'`（若要保留單字名應大幅降權並精選常見自然單字名），將名字池擴充至至少 80–150 個貼近 1998–2008 年出生世代的台灣常見雙字名並排除明顯諧音組合；`generate.js` 第 41 行加上最大重試上限（例如超過 1,000 次改拋出明確錯誤，或改為僅對 `studentId` 與 `certificateNo` 強制全域唯一）；修正後重新生成含 `鄭庭` 與重複 `志明` 之樣本。

3. **補齊 `assertNoForbidden` 對學生其餘 12 欄與學校欄位的違禁字檢查**
   - **檔案路徑**：[src/randomStudent.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/randomStudent.js#L7-L12)、[src/generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js#L20-L35)
   - **欄位／函式**：`assertNoForbidden(student)`、`generateEnrollmentPdf(data, outputPath, school)`
   - **現況**：`assertNoForbidden` 僅檢查 `name`、`studentId`、`certificateNo`、`department`、`departmentEn` 5 個欄位，未檢查其餘 12 個學生欄位（如 `status`、`schoolNameZh`、`schoolNameEn`、`program`、`degree`、`grade`、`academicTerm` 等），也未檢查注入的 `school.schoolNameZh`、`school.schoolNameEn`、`school.unit`、`school.issuePlace`、`school.title`。若測試資料或舊設定（例如仍含「示意」的 [config/school.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/school.json#L4-L6)）誤入上述欄位，不會被攔截。
   - **應改成什麼**：將 `assertNoForbidden` 改為檢查學生資料全部 17 個欄位；並在 `generateEnrollmentPdf` 內對 `school` 的上述 5 個非免責聲明欄位執行違禁字檢查（維持排除 `watermarkText` 與 `footerDisclaimer`）。

4. **修補 `verify.js` 的 4 個關鍵驗證盲點**
   - **檔案路徑**：[verify.js](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.js#L11-L58)
   - **欄位／函式**：主驗證迴圈（第 11–12、15、43–44、56 行）
   - **現況**：
     - 未驗證 `student.name` 不重複（與 `README.md` 第 23 行宣稱不一致），亦未驗證姓名格式（目前輸入 `"A"` 或 `"123"` 都能通過）。
     - 未嚴格驗證每筆 JSON 物件恰為規範的 17 個欄位且全為非空字串（若混入多餘髒欄位不會報錯）。
     - 第 43–44 行分開檢查 `startsWith` 與 `/^\(115\).+教註字第 (?!000000)\d{6} 號$/`，因為中間使用 `.+`，若字串變成 `(115)臺大教註字第 假字教註字第 123456 號` 仍可繞過驗證。
     - 第 56 行 `!/身分證字號|校印示意|https?:|QR Code/.test(text)` 未加 `/i` 旗標，小寫 `qr code` 或大寫 `HTTPS://` 會漏抓。
   - **應改成什麼**：加入姓名唯一性斷言與 `^[\u4e00-\u9fff]{2,4}$` 格式檢查；新增 17 欄鍵名集合與型別全為非空字串的嚴格斷言；將證明編號檢查合併為精確比對 `school.certificatePrefix` 的單一正則 `new RegExp('^\\(115\\)' + escapeRegExp(school.certificatePrefix) + '第 (?!000000)\\d{6} 號$')`；第 56 行正則加上 `/i`。

---

## 建議改的清單（可留到 v0.3 或以後）

1. **改善匯入 JSON 的機器可讀性與日期格式（留到 v0.3）**
   - **檔案路徑**：[src/randomStudent.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/randomStudent.js#L24-L34)、[output/students-import.json](file:///home/hatch/workspace/taiwan-enrollment-demo/output/students-import.json)
   - **欄位／函式**：`randomStudent()` 回傳物件
   - **現況**：日期存成不補零的中文顯示字串（如 `"birthDate": "2002年10月1日"`、`"enrollmentDate": "2024年9月"`），且缺少結構化代碼欄位（`programCode`、`gradeNumber`、`academicYear`、`semester`、`unit`、`issuePlace`）。若外部教務系統直接匯入，必須另寫中文字串剖析器並反拆 `studentId`。
   - **應改成什麼**：在 JSON 補上 ISO-8601 日期（`YYYY-MM-DD` / `YYYY-MM`）與結構化代碼欄位，或將資料層改為標準格式、由 PDF 渲染層負責格式化為西元中文／民國日期。

2. **修正出生月份與台灣 9/1 入學切點之落差，並支援 29–31 日（留到 v0.3）**
   - **檔案路徑**：[src/randomStudent.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/randomStudent.js#L30)
   - **欄位／函式**：`randomStudent()` 第 30 行 `birthDate`
   - **現況**：僅以 `gregorian - age` 算出生年且月隨機 `1–12`、日隨機 `1–28`。台灣學制以 9 月 1 日為足齡入學切點，現有 8 筆中有 3 筆為 10–12 月出生（`B13201084` 2006/10/15、`D15203050` 2002/10/1、`D14101078` 2001/12/3），代表在未跳級情況下入學時尚未滿 18／24 歲；且 29–31 日永遠不會出現。
   - **應改成什麼**：依 `enrollmentDate`（9 月）回推合理出生區間（例如前一年 9/2 至當年 9/1），並按實際月份天數產生合法日數（含 29–31 日與閏年）。

3. **調整學制抽樣比例並評估博士班修業年限（留到 v0.3）**
   - **檔案路徑**：[src/randomStudent.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/randomStudent.js#L15-L29)
   - **欄位／函式**：`randomStudent()` 第 15、18、29 行
   - **現況**：`pick(['B', 'R', 'D'])` 等機率各 1/3，導致目前 8 筆樣本中博士生高達 4 筆（50%）、學士生僅 1 筆（12.5%），與台灣大學真實學生組成落差明顯；此外台灣《大學法》規定博士班修業 2–7 年，固定 4 年且年級陣列僅到「四年級」未能反映博五～博七實務。
   - **應改成什麼**：改採加權抽樣（如 B 60%、R 30%、D 10%），並視需求將博士班年級支援擴充至一～七年級（或持續於文件標明 4 年為 demo 假設）。

4. **對齊台灣中文在學證明書實務細節與統一「臺／台」用字（留到 v0.3）**
   - **檔案路徑**：[src/generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js#L25-L32)、[config/schools.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/schools.json#L12)、[README.md](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md#L38-L46)
   - **欄位／函式**：`rows` 陣列、`studentIdRule`
   - **現況**：
     - 台灣大學中文在學證明書實務上通常**不列「預計畢業日期」**（多於另行申請之預計畢業證明書載明），且極少單獨列「核發地點：〇〇市」；「學位別：`學士（學士班）`」略顯重複、「在學狀態：`在學中`」實務常簡寫為「在學」；核發日期實務多為民國紀年（如「中華民國115年11月27日」，v0.3 待辦已規劃）。
     - `config/schools.json` 校名與字頭用「臺」（國立臺灣大學、臺大教註字、臺北市、臺南市），但 `studentIdRule` 寫「台大依公開結構」，`README.md` 亦「臺／台」混用。
   - **應改成什麼**：v0.3 套用 Kevin 前端模板時同步對齊台灣教務欄位習慣；`config/schools.json` 與文件內統一「臺／台」用字，並建議在 `config/schools.json` 各系補上 `collegeNameZh` 方便對照 `collegeCode`。

5. **檢核各校每系是否皆開 B/R/D 並補空清單防禦（留到 v0.3）**
   - **檔案路徑**：[config/schools.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/schools.json)、[src/randomStudent.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/randomStudent.js#L17)
   - **欄位／函式**：各校 `departments[].programs`、`randomStudent()` 第 17 行
   - **現況**：4 校 24 個系全部填寫 `["B", "R", "D"]`，實務上部分學校碩博班可能以獨立研究所設名（例如陽明交大電機／資訊學院多採分所招生，詳見下方無法驗證說明）；同時 `randomStudent.js` 第 17 行若未來遇到某校某學制篩出空陣列，`pick([])` 會直接拋出底層 `RangeError`。
   - **應改成什麼**：查核各校最新招生／系所總覽更新 `programs`，並在 `randomStudent.js` 第 17 行檢查過濾結果非空後再抽樣。

6. **強化 `generate.js` CLI 參數解析、`--student` 相容性與寫檔一致性（留到 v0.3）**
   - **檔案路徑**：[generate.js](file:///home/hatch/workspace/taiwan-enrollment-demo/generate.js#L14-L17)、[generate.js](file:///home/hatch/workspace/taiwan-enrollment-demo/generate.js#L29-L33)、[generate.js](file:///home/hatch/workspace/taiwan-enrollment-demo/generate.js#L45-L53)
   - **欄位／函式**：`main()`
   - **現況**：(a) 若執行 `node generate.js --school --random`，`--random` 會被當成 `schoolCode` 誤報「未知學校：`--random`」而非「參數缺少值」；(b) `--student` 載入 `mock-students.json` 未檢查檔案存在與是否為陣列，且若舊格式缺少 `schoolCode`，會在渲染階段才報不明確的「學校配置不一致」；(c) 批次生成 3 筆時若中途失敗，先前已落盤的 PDF 不會寫入 `students-import.json`，導致目錄失步。
   - **應改成什麼**：參數值若以 `--` 開頭應視為缺值；讀取 `mock-students.json` 加上 `ENOENT`／陣列／`schoolCode` 檢查；批次寫檔改採暫存或每筆完成即時更新 JSON。

7. **強化 `verify.sh` 與 PDF 嵌字／結構化文字驗證（留到 v0.3）**
   - **檔案路徑**：[verify.sh](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.sh#L6-L9)、[verify.js](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.js#L50-L67)
   - **欄位／函式**：`verify.sh` 迴圈、`verify.js` 文字與字型檢查區塊
   - **現況**：(a) `verify.sh` 未設 `shopt -s nullglob`，無 PDF 時會將字面 `output/*.pdf` 傳給 `pdftotext`，且暫存檔 `.pdf.txt`／`.pdf.info.txt` 直接殘留於 `output/`（若單獨跑 `node verify.js` 可能讀到舊檔）；(b) `verify.js` 第 63–67 行僅檢查系統 `.ttc` 檔是否有 glyph，**未用 `pdffonts` 實測 PDF 檔案本身是否已嵌入字型子集**（與 `README.md` 第 74 行描述略有落差）；(c) 第 50–54 行將全文去空白後僅做 `includes()`，未檢查「欄位名與欄位值是否對應」、未檢 PDF Metadata（`Title`/`Author`/`Subject`），亦無法驗證斜向浮水印是否存在（斜向浮水印文字被 `pdftotext` 拆散，現況係靠頁尾水平浮水印通過檢查）。
   - **應改成什麼**：`verify.sh` 加上 `shopt -s nullglob` 並將暫存輸出移至暫存目錄或驗證後清理；`verify.js` 改以 `pdffonts` 確認 `emb=yes`，並補上 PDF Metadata 與鍵值對應檢查。

---

## 逐筆核對表（8 筆）

> 統一基準：115 學年度第 1 學期、核發日 `2026年11月27日`、入學年 `= 116 − 年級`（西元年 `= 民國年 + 1911`）、修業年限 `B=4 / R=2 / D=4`、出生年 `= 入學西元年 − (18/22/24)`。以下均已透過 `pdftotext -layout` 核對 PDF 全文與 `output/students-import.json` 逐字一致。

| # | 姓名 | 學號 | 學校／系所（設定碼） | 學制／年級／入學年／預計畢業／出生年自洽性 | 證明編號 | 結論 |
|---|---|---|---|---|---|---|
| 1 | 鄭建宏 | `B13201084` | 國立清華大學 (`nthu`) 數學系 (`2-01-0`) | `B` 學士班／三年級／113年(`13`)→2024年9月／2028年6月／2006年10月15日 — **依程式規則自洽**（註：10月生依台灣9/1入學切點正常應晚一年入學）；姓名自然 | `(115)清大教註字第 406187 號` | **通過** |
| 2 | 鄭庭 | `D15203050` | 國立成功大學 (`ncku`) 化學系 (`2-03-0`) | `D` 博士班／一年級／115年(`15`)→2026年9月／2030年6月／2002年10月1日 — **依程式規則自洽**（註：10月生同上）；**單字名「鄭庭」在台灣實務上不自然** | `(115)成大教註字第 445713 號` | **有問題（姓名不自然）** |
| 3 | 許志明 | `D13202095` | 國立成功大學 (`ncku`) 物理學系 (`2-02-0`) | `D` 博士班／三年級／113年(`13`)→2024年9月／2028年6月／2000年7月20日 — **完全自洽**；姓名本身自然，但與第 8 筆 `謝志明` 重複菜市場名「志明」（2/8）且世代感偏舊 | `(115)成大教註字第 334482 號` | **通過（備註：名字與 #8 重複）** |
| 4 | 陳子安 | `D12201015` | 國立陽明交通大學 (`nycu`) 電機工程學系 (`2-01-0`) | `D` 博士班／四年級／112年(`12`)→2023年9月／2027年6月／1999年5月8日 — **完全自洽**；姓名自然且貼合世代 | `(115)陽明交大教註字第 720922 號` | **通過** |
| 5 | 吳文慧 | `R14302087` | 國立成功大學 (`ncku`) 土木工程學系 (`3-02-0`) | `R` 碩士班／二年級／114年(`14`)→2025年9月／2027年6月／2003年3月20日 — **完全自洽**；姓名自然 | `(115)成大教註字第 993987 號` | **通過** |
| 6 | 曾宇翔 | `R14203093` | 國立臺灣大學 (`ntu`) 化學系 (`2-03-0`) | `R` 碩士班／二年級／114年(`14`)→2025年9月／2027年6月／2003年3月25日 — **完全自洽**；姓名自然且貼合世代 | `(115)臺大教註字第 387421 號` | **通過** |
| 7 | 吳宜庭 | `D14101078` | 國立陽明交通大學 (`nycu`) 資訊工程學系 (`1-01-0`) | `D` 博士班／二年級／114年(`14`)→2025年9月／2029年6月／2001年12月3日 — **依程式規則自洽**（註：12月生依9/1入學切點正常應晚一年入學）；姓名自然且貼合世代 | `(115)陽明交大教註字第 357795 號` | **通過** |
| 8 | 謝志明 | `R15202032` | 國立臺灣大學 (`ntu`) 物理學系 (`2-02-0`) | `R` 碩士班／一年級／115年(`15`)→2026年9月／2028年6月／2004年4月28日 — **完全自洽**；姓名本身自然，但與第 3 筆 `許志明` 重複「志明」 | `(115)臺大教註字第 403625 號` | **通過（備註：名字與 #3 重複）** |

---

## 各檢核項目補充說明與無法驗證範圍

- **第 1 項（姓名真實感）**：8 筆中 7 筆雙字名（鄭建宏、許志明、陳子安、吳文慧、曾宇翔、吳宜庭、謝志明）皆屬真實台灣姓名語感，但 1 筆單字名 `鄭庭` 明顯生硬，且 20 字名字池過小導致 8 筆內即出現兩位「志明」（25%）、兩位姓「鄭」、兩位姓「吳」，姓名池刻板菜市場名比例偏高。
- **第 2 項（9 碼學號規則）**：8 筆全數符合 9 碼格式、流水號落在 `15`–`95`（程式 `randomInt(1, 100)` 範圍 `[1, 99]`，不會產出 `00`），系所 4 碼與 [config/schools.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/schools.json) 完全一致；臺大 2 筆（化學 `2030`、物理 `2020`）符合臺大理學院公開慣例。
- **第 3 項（證明編號）**：8 筆皆為 `(115)<字頭>第 <6位數> 號`，年份 `115` 對應 `2026`、字頭與 4 校完全對應、序號均為 6 位且無重複；程式 `randomInt(1, 1000000)` 範圍 `[1, 999999]`，不會產出 `000000`。
- **第 4 項（多校配置）**：4 校中英文校名、教務處註冊組與核發地點（臺大臺北市、陽明交大新竹市、清大新竹市、成大臺南市；陽明交大 6 系均屬原交大新竹光復校區系所，核發地點新竹市合理）皆正確，每校恰好 6 系且無放錯學校之系所。跨校同名系所檢核：`資訊工程學系` 在臺大為 `collegeCode: "9"` / `Computer Science and Information Engineering`，在陽明交大為 `collegeCode: "1"` / `Computer Science`（資訊學院與電機學院 `2` 獨立），在清大為 `collegeCode: "3"` / `Computer Science`（與電機同屬電資學院 `3`），英文系名差異其實符合三校各自慣用官方英譯，`collegeCode` 差異亦反映各校學院編號不同（且設定檔已聲明臺大以外為開發用映射）。
  - **無法驗證聲明**：本複核未連網查詢四校 115 學年度最新官網系所總覽與招生簡章，因此**無法 100% 驗證**所有 24 個系所是否皆以原學系名稱同時招收學／碩／博班（例如陽明交大電機／資工碩博班實務上多設有獨立研究所分流），亦無法逐字驗證各校教務處英文在學證明書是否於系名前加註 `Department of`。
- **第 5 項（import JSON）**：8 筆均為完整 17 欄、全部值皆為非空字串，與 `output/enrollment-*.pdf` 8 份檔案 1:1 對應且全文一致；唯日期採中文非補零格式且缺結構化代碼欄位，不利直接匯入資料庫（見建議改第 1 項）。
- **第 6 項（繁體中文與台灣教務寫法）**：全專案無任何簡體字殘留；主要問題為 `README.md` 殘留大陸用語「在學證明」與「匯入」（見必須改第 1 項），以及部分欄位較不符台灣中文在學證明書實務慣例（見建議改第 4 項）。
- **第 7 項（違禁字與 `verify.js` 盲點）**：8 筆學生資料全部 17 欄及 `config/schools.json` 各資料欄位皆無 `示範／測試／範例／DEMO／Test／Sample` 殘留，安全邊界（浮水印、頁尾、無校徽／校印／簽名／QR Code）均合規；歷史檔 [config/school.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/school.json) 留有 `（示意）` 字樣但未被 v0.2 讀取。`assertNoForbidden` 與 `verify.js` 盲點已列於必須改第 3、4 項及建議改第 7 項。
- **第 8 項（其他具體問題）**：除上述博士 4 年假設、每系全開 B/R/D、姓名去重死迴圈、CLI 與 `--student` 邊界及 `README.md` 與程式一致性外，已確認證書序號不含 `000000`、學號流水號不含 `00`、`mock-students.json` 已清空為 `[]`。

---

## 檢查方法說明

1. **完整閱讀的檔案（無任何修改）**：
   - [config/schools.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/schools.json)
   - [config/school.json](file:///home/hatch/workspace/taiwan-enrollment-demo/config/school.json)
   - [src/randomStudent.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/randomStudent.js)
   - [src/generateEnrollmentPdf.js](file:///home/hatch/workspace/taiwan-enrollment-demo/src/generateEnrollmentPdf.js)
   - [output/students-import.json](file:///home/hatch/workspace/taiwan-enrollment-demo/output/students-import.json)
   - [README.md](file:///home/hatch/workspace/taiwan-enrollment-demo/README.md)
   - [verify.js](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.js)
   - [verify.sh](file:///home/hatch/workspace/taiwan-enrollment-demo/verify.sh)
   - [generate.js](file:///home/hatch/workspace/taiwan-enrollment-demo/generate.js)
   - [mock-students.json](file:///home/hatch/workspace/taiwan-enrollment-demo/mock-students.json)
   - [package.json](file:///home/hatch/workspace/taiwan-enrollment-demo/package.json)
2. **執行的唯讀檢查命令**：
   - `ls -la && ls -la config src output` 及針對 `output/enrollment-*.pdf` 全部 8 份執行 `pdftotext -layout "$f" -`（全數 8 份皆完整逐字檢視，含 `B13201084`、`D15203050`、`D13202095` 與其餘 5 份）。
   - `head -n 20 output/*.pdf.info.txt` 檢查 8 份 PDF 的 A4 尺寸、頁數、Metadata（`Title`/`Author`/`Subject`）與檔案大小。
   - 兩次 `node -e` 唯讀腳本：分別驗證 `output/students-import.json` 8 筆資料的鍵名集合（17 欄）與字串型別一致性，以及掃描全部設定檔、程式碼、文件與 PDF 擷取文字是否殘留簡體字、大陸用語或「臺／台」混用。
