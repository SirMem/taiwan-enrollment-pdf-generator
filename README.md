# 在學證明書 PDF 生成器 v0.5.0

本專案生成教務系統開發用合成資料，不使用真實學生資料，PDF **非正式證明文件**，不代表任何學校核發、認可或授權。v0.3 版式來源為 Kevin 提供的 NCYU 模板圖片，依 `neon-review-v0.3-layout.md` 實作；只借版式，未抄個人資料，也未讀取或修改原始圖片。姓名與資料欄位使用自然組合；若巧合與真人相同，不代表該人就讀或取得證明。

v0.4.0 去掉斜向浮水印「SAMPLE 樣本僅供開發測試」與水平同文行；保留頁尾中文「本文件為教務系統開發測試樣本，非正式證明文件」（9pt、紅字 #aa2222、y=711）及英文「For academic system development only. This sample is not an official certificate.」（7pt、y=728）原文。中央「校印（示意）」淡灰空框已於 v0.5.0 移除。沒有複製任何真章／校徽／簽名，沒有新增圖片，也不使用 QR Code、驗證碼或查驗網址。

v0.5.0 刪除了中央「校印（示意）」淡灰空框及文字；頁尾中英文聲明原文保留，沒有加真章／校徽／圖片。其餘版式、欄位、隨機資料與多校邏輯不變。

## 執行

Node.js 18+，使用既有 pdfkit 0.17.2、fontkit 2.0.4，不新增相依套件。系統需安裝 Noto CJK；驗證需 Poppler 的 pdftotext 與 pdfinfo。必要時離線安裝：

```sh
npm install --offline --cache .npm-cache --ignore-scripts --no-audit --no-fund
npm start
npm run generate
node generate.js --school ntu
node generate.js --random --school nthu
node generate.js --student B15201052
bash verify.sh
```

`npm start` 每次隨機選校並產生一筆學生；無參數的 `npm run generate` 每次隨機選三所不同學校，各生成一位學生。`--school` 指定學校時生成一筆；`--random` 可單獨使用，亦可與 `--school` 合用。`--student` 僅能單獨使用，從既有 import JSON 或相容 mock 檔尋找學號，找不到明確報錯並以非零狀態結束。上面的學號僅為語法例，請換成實際已產生的學號。

PDF 寫入 `output/enrollment-<學號>.pdf`；重產既有學號會覆寫該 PDF。`output/students-import.json` 累積為陣列，依學號去重更新；新生成資料同時避開既有姓名、學號及證明編號。供單程序依序執行，未提供多程序同時寫入鎖。CLI 列出學校、姓名、學號、證明編號、完整 PDF 路徑及 bytes。

v0.1 的 mock 資料已清空，不再作批次來源；舊 `config/school.json` 留作歷史相容參考，渲染器不再讀取。舊版 PDF 請移出 output，再驗證 v0.5.0，以免混入不符合本版規格的文件。

## 多校與隨機規則

`config/schools.json` 包含以下五校，每校至少六系，含中英文系名、學院／系所／組別代碼與 B/R/D 適用學制。學校配置由呼叫端注入 PDF 渲染器。

| code | 校名 | 證明編號字頭 |
| --- | --- | --- |
| ntu | 國立臺灣大學 | 臺大教註字 |
| nycu | 國立陽明交通大學 | 陽明交大教註字 |
| nthu | 國立清華大學 | 清大教註字 |
| ncku | 國立成功大學 | 成大教註字 |
| ncyu | 國立嘉義大學 | 嘉大教註字 |

學號結構以台大教務處公開學號說明為依據：固定九碼，第 1 碼 B 學士／R 碩士／D 博士（公開規則另有 E 進修學士，本版不生成）；第 2–3 碼入學民國年末兩碼；第 4 碼學院；第 5–6 碼系所；第 7 碼組別（0 未分組）；第 8–9 碼流水號 01–99。例如 B95201052 為 95 學年度理學院數學系學士生，流水號 52。112／113／114／115 學年度在兩碼欄位編為 12／13／14／15。本版驗證只處理這個入學年代。

**其他四校（含 NCYU）沿用相同九碼結構作 demo，不代表其實際學號制度；配置中的各校系所代碼是開發用映射，並非完整官方代碼表。**

以 115 學年度第 1 學期、2026年11月27日核發為固定基準。學士及博士採四年、碩士採兩年；入學年 = 116 − 年級，入學月份為九月，預計畢業為入學西元年加修業年限的六月。學士／博士 112–115 入學分別為四至一年級；碩士 114–115 入學為二至一年級。出生年按入學時學士18歲、碩士22歲、博士24歲的年度差估算，月隨機1–12、日1–28，確保有效日期。博士四年是開發情境假設。

姓名由台灣常見姓氏與自然名字組合，使用 100 個雙字名，姓名共 3 字；新資料姓名、學號及證明編號全域去重，最多嘗試 1000 次，超限明確報錯。`src/randomStudent.js` 匯出 `randomStudent(school, options)`（options.program 可指定 B/R/D）、`randomSchool()` 與 `assertNoForbidden(student)`；學生全部 22 個欄位須為非空字串，且含「示範」「測試」「範例」「DEMO」「Test」「Sample」（英文不分大小寫）即拋錯。PDF 產生入口也執行此檢查，並檢查學校的 schoolNameZh、schoolNameEn、unit、issuePlace、title；校印示意已移除；頁尾免責聲明排除。

**證明編號為 demo 自訂格式、非官方格式**，沒有宣稱台大或其他學校存在統一的公開固定格式。本版格式為 `(115)臺大教註字第 000123 號`：核發民國年份＋各校自訂教務字頭＋六位隨機序號（000001–999999），其餘學校替換表中的字頭。編號僅存於 JSON 與 CLI，PDF 不顯示。

## 匯入 JSON

位置：`output/students-import.json`，UTF-8 JSON 陣列；所有欄位均為字串，日期採西元中文格式，學年度採民國紀年。內容可作教務系統匯入資料，正式系統仍應依其欄位契約轉換。

| 欄位 | 說明 |
| --- | --- |
| unit | 核發單位（僅 JSON） |
| issuePlace | 核發地點（僅 JSON） |
| certificateNo | 自訂證明編號 |
| name | 合成中文姓名 |
| nameEn | 中文姓名衍生的羅馬拼音 |
| programEn | 英文學制 |
| academicTermEn | 西元學年與學期英文 |
| studentId | 九碼學號，去重鍵 |
| department | 中文系名 |
| departmentEn | 英文系名 |
| program | 學士班／碩士班／博士班 |
| degree | 學士／碩士／博士 |
| grade | 一至四年級 |
| birthDate | YYYY年M月D日 |
| enrollmentDate | YYYY年9月 |
| expectedGraduationDate | YYYY年6月 |
| status | 在學中 |
| academicTerm | 115學年度第1學期 |
| issueDate | 2026年11月27日 |
| schoolCode | ntu／nycu／nthu／ncku／ncyu |
| schoolNameZh | 中文校名 |
| schoolNameEn | 英文校名 |

## 驗證與字型

`bash verify.sh` 依 import JSON 檢查全部累積 PDF，透過 pdfinfo、pdftotext 檢查 A4 單頁、必要欄位與中文完整性、舊浮水印文字零出現、校印示意佔位已移除（零出現）及中英文頁尾；檢查九碼學號、系所代碼、學制、年級與日期、編號格式、違禁字及 PDF／JSON 一一對應。產生 `.pdf.txt` 與 `.pdf.info.txt` 供抽查。字型檢查涵蓋每份 PDF 擷取出的所有顯示字元，Regular 與 Bold 均不得缺 glyph，並排除替代字元與 .notdef。

使用系統 `/usr/share/fonts/opentype/noto/NotoSansCJK-{Regular,Bold}.ttc` 的 `NotoSansCJKtc-{Regular,Bold}`，由 PDFKit／fontkit 嵌入字型子集。缺少字型會報錯，不退回缺中文字型。Noto CJK 採 SIL Open Font License，系統授權資訊在 `/usr/share/doc/fonts-noto-cjk/copyright`。文字驗證不取代人工版面檢視。

## v0.5.0 版式與模板差異

A4 直式單頁，四行居中標題、右上角雙語日期（2026/11/27）、無框線與底色的七欄雙語正文，依序為學號、姓名、出生日期、學制、系所、年級、學年學期。校名、英文標題、系所及證明句縮寫皆由所選學校配置提供。英文系名統一使用 Department of 前綴。

- 移除斜向與水平 SAMPLE 浮水印，保留紅色中英文開發測試頁尾聲明，中央「校印（示意）」淡灰空框已移除。
- 不使用模板中央校徽、校印或簽名，也不加入 QR Code、驗證碼或查驗網址。
- 模板有身分證字號欄；本專案基於個資最小化移除，PDF 與 JSON 均無此欄。
- PDF 不顯示證明編號、入學日期、預計畢業日期、在學狀態、核發地點及核發單位。前四項保留於原有 JSON；後兩項仍由學校配置提供，並新增至 JSON，供匯入端使用。
- 中文證明句依 Neon 實讀採「茲證明上述學生該學期在本校就讀」，與任務簡述「該學年」不同。英文採指定句式，代入 NTU／NYCU／NTHU／NCKU／NCYU。
- JSON grade 保持「一至四年級」格式，PDF 轉為阿拉伯數字 1–4；出生日期及核發日僅於 PDF 轉為 YYYY/MM/DD，JSON 保留中文日期。
- 中文採系統 NotoSansCJKtc 字型，非模板楷／明體；值欄統一 x=180pt，長英文系名縮小字級並允許折行。

英文姓名由 `src/romanization.js` 的逐字對照表生成，覆蓋現有姓氏與 100 個雙字名用字。採自訂無聲調漢語拼音（多音字固定讀音），姓氏在前、名字在後，名字兩音節以連字號連接，姓與名字首音節首字母大寫。這是合成資料顯示規則，不代表護照姓名。英文學制由 B/R/D 映射，英文學期由民國年加 1911 生成，新增英文欄位均納入 assertNoForbidden。

NCYU 六系與 B/R/D 適用性參考[校方公開系所清單](https://website.ncyu.edu.tw/ncyu_eng/Contents?nodeId=59533)，中英文系名為公開名稱，代碼及「嘉大教註字」證明編號字頭為 demo 自訂映射，非官方格式。其餘四校亦維持既有 demo 規則。

既有 v0.2 合成資料已補英文欄位並重產 PDF；CLI 查詢舊資料亦會補上衍生欄位。verify.sh 同時擷取 layout、raw 與 bbox，驗證七欄雙語順序、日期右上角位置、底部證明句、舊浮水印零出現、校印示意佔位已移除（零出現）、中英文頁尾、A4 單頁、字型 glyph、資料自洽、禁止欄位及 PDF／JSON 對應。

## 已知限制與後續建議

尚無多程序寫入鎖；固定 115 學年度第 1 學期及核發日，博士四年為開發假設。後續可加入視覺回歸、跨平台字型設定、可配置學期及日期、各校學號制度與其他四校學制適用性的完整官方查核。
