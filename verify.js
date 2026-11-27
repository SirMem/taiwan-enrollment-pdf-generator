'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const fontkit = require('fontkit');
const schools = require('./config/schools.json');
const { slashDate, displayRows } = require('./src/displayFields');
const { romanizeName } = require('./src/romanization');
const { assertNoForbidden } = require('./src/randomStudent');
const output = path.join(__dirname, 'output');
const students = JSON.parse(fs.readFileSync(path.join(output, 'students-import.json'), 'utf8'));
assert(Array.isArray(students) && students.length > 0, '缺少匯入資料');
assert.equal(new Set(students.map(s => s.studentId)).size, students.length, '學號重複');
assert.equal(new Set(students.map(s => s.certificateNo)).size, students.length, '證明編號重複');
assert.equal(new Set(students.map(s => s.name)).size, students.length, '姓名重複');
const studentFields = ['issuePlace', 'unit', 'nameEn', 'programEn', 'academicTermEn', 'certificateNo', 'name', 'studentId', 'department', 'departmentEn', 'program', 'degree', 'grade', 'birthDate', 'enrollmentDate', 'expectedGraduationDate', 'status', 'academicTerm', 'issueDate', 'schoolCode', 'schoolNameZh', 'schoolNameEn'];
function escapeRegExp(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
let allText = '';
for (const student of students) {
  assert.deepEqual(Object.keys(student).sort(), [...studentFields].sort(), '學生欄位須恰為規範的 22 欄');
  assertNoForbidden(student);
  assert.match(student.name, /^[\u4e00-\u9fff]{2,4}$/, '姓名格式');
  const school = schools.find(s => s.code === student.schoolCode);
  assert(school, '未知學校');
  for (const key of ['schoolNameZh', 'schoolNameEn', 'unit', 'issuePlace']) assert.equal(student[key], school[key]);
  const id = /^([BRD])(\d{2})(\d)(\d{2})(\d)(0[1-9]|[1-9]\d)$/.exec(student.studentId);
  assert(id, '學號必須9碼');
  const [, type, entry, college, department, group] = id;
  const entryYear = 100 + Number(entry), year = entryYear + 1911, duration = type === 'R' ? 2 : 4;
  const grade = 116 - entryYear;
  assert(grade >= 1 && grade <= duration, '入學年範圍');
  assert.equal(student.grade, `${['','一','二','三','四'][grade]}年級`);
  const dept = school.departments.find(d => d.nameZh === student.department);
  assert(dept && dept.programs.includes(type), '系所或學制不符');
  assert.equal(student.departmentEn, dept.nameEn);
  assert.equal(college + department + group, dept.collegeCode + dept.departmentCode + dept.groupCode);
  assert.equal(student.degree, {B:'學士',R:'碩士',D:'博士'}[type]);
  assert.equal(student.program, `${student.degree}班`);
  assert.equal(student.enrollmentDate, `${year}年9月`);
  assert.equal(student.expectedGraduationDate, `${year + duration}年6月`);
  const birth = /^(\d{4})年(\d{1,2})月(\d{1,2})日$/.exec(student.birthDate);
  assert(birth, '生日格式');
  const [, by, bm, bd] = birth.map(Number);
  const date = new Date(Date.UTC(by, bm - 1, bd));
  assert.equal(date.getUTCMonth() + 1, bm); assert.equal(date.getUTCDate(), bd);
  assert.equal(by, year - (type === 'B' ? 18 : type === 'R' ? 22 : 24));
  assert.equal(student.academicTerm, '115學年度第1學期');
  assert.equal(student.issueDate, '2026年11月27日');
  assert.equal(student.status, '在學中');
  assert.match(student.certificateNo, new RegExp('^\\(115\\)' + escapeRegExp(school.certificatePrefix) + '第 (?!000000)\\d{6} 號$'));
  const file = path.join(output, `enrollment-${student.studentId}.pdf`);
  const pdfBuffer = fs.readFileSync(file);
  const imageCount = (pdfBuffer.toString('latin1').match(/\/Subtype \/Image/g) || []).length;
  assert.equal(imageCount, 0, `${file}: /Subtype /Image must occur exactly 0 times`);
  const size = fs.statSync(file).size; assert(size > 5120);
  const info = fs.readFileSync(`${file}.info.txt`, 'utf8');
  const text = fs.readFileSync(`${file}.txt`, 'utf8');
  assert.match(info, /Pages:\s+1\b/); assert.match(info, /Page size:.*A4/);
  const normalized = text.replace(/\s+/g, '');
  const expected = [school.schoolNameZh,school.schoolNameEn,school.title,school.titleEn,school.footerDisclaimer,
    ...displayRows(student).flat(), '日期：','Date :',slashDate(student.issueDate),
    '茲證明上述學生該學期在本校就讀',
    `The letter certifies that above student was enrolled in ${school.shortNameEn} at the designated semester`,
    'For academic system development only. This sample is not an official certificate.'];
  for (const value of expected.filter(Boolean)) assert(normalized.includes(value.replace(/\s+/g,'')), `PDF缺少：${value}`);
  assert.equal(student.nameEn,romanizeName(student.name));
  assert.equal(student.programEn, {B:"Bachelor's Program",R:"Master's Program",D:'Doctoral Program'}[type]);
  assert.equal(student.academicTermEn,'2026 Year 1 semester');
  let previous=-1;
  for(const label of ['學號：','姓名：','出生日期：','學制：','系所：','年級：','學年學期：']) {
    const pos=normalized.indexOf(label); assert(pos>previous,`欄位順序錯誤：${label}`); previous=pos;
  }
  assert(!/[\uFFFD\u25A1\u25A0]|\.notdef/.test(text), '中文異常');
  assert(!/身分證|ID Number|https?:|QR|驗證碼|查驗網址/i.test(text));
  for(const value of [student.certificateNo,student.enrollmentDate,student.expectedGraduationDate,student.status,'核發地點','核發單位','證明編號']) assert(!normalized.includes(value.replace(/\s+/g,'')),`PDF不應顯示：${value}`);
  const rawNormalized = fs.readFileSync(`${file}.raw.txt`,'utf8').replace(/\s+/g,'');
  assert.equal((rawNormalized.match(/SAMPLE|樣本僅供開發測試/g)||[]).length, 0, '不得出現舊浮水印文字');
  assert.equal((rawNormalized.match(/校印（示意）/g) || []).length, 0, '校印示意佔位須為 0 次');
  const bbox=fs.readFileSync(`${file}.bbox.html`,'utf8');
  const datePosition=/<word xMin="([\d.]+)" yMin="([\d.]+)"[^>]*>2026\/11\/27<\/word>/.exec(bbox);
  assert(datePosition && Number(datePosition[1])>=430 && Number(datePosition[2])>=200 && Number(datePosition[2])<230,'日期須在右上角');
  allText += text;
  console.log(`PASS ${student.schoolNameZh} | ${student.name} | ${student.studentId} | ${student.certificateNo} | ${size} bytes | A4 單頁／內容／日期／安全標記`);
}
const pdfs = fs.readdirSync(output).filter(f => f.endsWith('.pdf'));
assert.deepEqual(pdfs.sort(), students.map(s => `enrollment-${s.studentId}.pdf`).sort(), 'PDF 與匯入資料須一一對應；請移走舊版 PDF');
for (const weight of ['Regular','Bold']) {
  const font = fontkit.openSync(`/usr/share/fonts/opentype/noto/NotoSansCJK-${weight}.ttc`, `NotoSansCJKtc-${weight}`);
  const missing = [...new Set([...allText].filter(c => c.codePointAt(0) >= 32 && !font.hasGlyphForCodePoint(c.codePointAt(0))))];
  assert.deepEqual(missing, [], `${weight} 缺 glyph`);
  console.log(`PASS ${font.postscriptName}：全部輸出字元 glyph 完整`);
}
console.log(`ALL PASS：${students.length} 份 PDF 與 students-import.json`);
