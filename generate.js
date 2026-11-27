'use strict';
const path = require('node:path');
const fs = require('node:fs/promises');
const schools = require('./config/schools.json');
const { randomStudent, randomSchool, addEnglishFields } = require('./src/randomStudent');
const { generateEnrollmentPdf } = require('./src/generateEnrollmentPdf');
const output = path.join(__dirname, 'output');
async function main() {
  const args = process.argv.slice(2);
  let schoolCode, studentId, random = false;
  while (args.length) {
    const flag = args.shift();
    if (flag === '--random' && !random) random = true;
    else if (flag === '--school' && !schoolCode) schoolCode = args.shift();
    else if (flag === '--student' && !studentId) studentId = args.shift();
    else throw new Error('用法：node generate.js [--random] [--school ntu|nycu|nthu|ncku|ncyu] 或 --student <學號>');
    if ((flag === '--school' && !schoolCode) || (flag === '--student' && !studentId)) throw new Error('參數缺少值');
  }
  if (studentId && (random || schoolCode)) throw new Error('--student 不可與其他模式合用');
  const school = schoolCode && schools.find(s => s.code === schoolCode);
  if (schoolCode && !school) throw new Error(`未知學校：${schoolCode}`);
  await fs.mkdir(output, { recursive: true });
  const importPath = path.join(output, 'students-import.json');
  let imported;
  try { imported = JSON.parse(await fs.readFile(importPath, 'utf8')); }
  catch (e) { if (e.code !== 'ENOENT') throw e; imported = []; }
  if (!Array.isArray(imported)) throw new Error('匯入資料必須為陣列');
  let selected;
  if (studentId) {
    const legacy = require('./mock-students.json');
    const found = imported.find(s => s.studentId === studentId) || legacy.find(s => s.studentId === studentId);
    if (!found) throw new Error(`找不到學生：${studentId}`);
    const config = schools.find(s => s.code === found.schoolCode);
    selected = [addEnglishFields({ ...found, issuePlace: config.issuePlace, unit: config.unit })];
  } else {
    const pool = school ? [school] : random ? [randomSchool()] : [...schools];
    selected = [];
    const count = random || school ? 1 : 3;
    for (let i = 0; i < count; i++) {
      const chosen = pool.splice(require('node:crypto').randomInt(pool.length), 1)[0];
      let s;
      for (let attempt = 0; attempt < 1000; attempt++) {
        const candidate = randomStudent(chosen);
        if (![...imported, ...selected].some(old => old.studentId === candidate.studentId || old.name === candidate.name || old.certificateNo === candidate.certificateNo)) {
          s = candidate;
          break;
        }
      }
      if (!s) throw new Error('姓名／學號／證明編號去重重試超限（最多 1000 次）');
      selected.push(s);
    }
  }
  for (const student of selected) {
    const config = schools.find(s => s.code === student.schoolCode);
    const outputPath = path.join(output, `enrollment-${student.studentId}.pdf`);
    await generateEnrollmentPdf(student, outputPath, config);
    const index = imported.findIndex(s => s.studentId === student.studentId);
    if (index >= 0) imported[index] = student; else imported.push(student);
    console.log(JSON.stringify({school:student.schoolNameZh,name:student.name,studentId:student.studentId,certificateNo:student.certificateNo,pdf:outputPath,bytes:(await fs.stat(outputPath)).size}));
  }
  await fs.writeFile(importPath, JSON.stringify(imported, null, 2) + '\n');
}
main().catch(error => { console.error(`生成失敗：${error.message}`); process.exitCode = 1; });
