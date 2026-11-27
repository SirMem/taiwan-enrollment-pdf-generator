'use strict';
const { randomInt } = require('node:crypto');
const { romanizeName } = require('./romanization');
const schools = require('../config/schools.json');
const pick = values => values[randomInt(values.length)];
const pad = n => String(n).padStart(2, '0');
const forbidden = /示範|測試|範例|demo|test|sample/i;
const studentFields = ['issuePlace', 'unit', 'nameEn', 'programEn', 'academicTermEn', 'certificateNo', 'name', 'studentId', 'department', 'departmentEn', 'program', 'degree', 'grade', 'birthDate', 'enrollmentDate', 'expectedGraduationDate', 'status', 'academicTerm', 'issueDate', 'schoolCode', 'schoolNameZh', 'schoolNameEn'];
function assertNoForbidden(student, fields = studentFields) {
  for (const key of fields) {
    if (typeof student[key] !== 'string' || !student[key].trim() || forbidden.test(student[key])) throw new Error(`資料欄位不合法或含違禁字：${key}`);
  }
  return student;
}
function randomSchool() { return pick(schools); }
function randomStudent(school, options = {}) {
  const type = options.program || pick(['B', 'R', 'D']);
  if (!['B', 'R', 'D'].includes(type)) throw new Error('未知學制');
  const department = pick(school.departments.filter(d => d.programs.includes(type)));
  const duration = type === 'R' ? 2 : 4;
  const grade = randomInt(1, duration + 1);
  const entryYear = 116 - grade;
  const gregorian = entryYear + 1911;
  const age = type === 'B' ? 18 : type === 'R' ? 22 : 24;
  const name = pick([... '陳林黃張李王吳劉蔡楊許鄭謝郭洪曾邱廖賴徐']) + pick([
    '怡君', '家瑋', '俊宏', '雅婷', '佩珊', '建宏', '宜庭', '欣怡', '嘉恩', '婉婷',
    '子安', '宇翔', '柏宇', '彥廷', '文慧', '哲宇', '冠宇', '冠廷', '冠霖', '冠佑',
    '冠宏', '冠翔', '冠穎', '冠維', '承恩', '承翰', '承佑', '承軒', '承祐', '承諺',
    '宇軒', '宇辰', '宇哲', '宇恩', '宇謙', '柏翰', '柏廷', '柏翔', '柏睿', '柏勳',
    '彥霖', '彥均', '彥宏', '彥儒', '彥丞', '家豪', '家銘', '家睿', '家佑', '家瑜',
    '子軒', '子翔', '子豪', '子涵', '子晴', '子萱', '子瑜', '子瑄', '子庭', '昱翔',
    '昱廷', '昱辰', '昱翰', '昱安', '昱宏', '俊傑', '俊廷', '俊佑', '俊諺', '俊毅',
    '佳穎', '佳蓉', '佳樺', '佳芸', '佳玲', '佳瑜', '佳慧', '怡萱', '怡婷', '怡臻',
    '怡伶', '怡蓁', '怡靜', '雅雯', '雅筑', '雅涵', '雅琪', '雅文', '雅惠', '郁婷',
    '郁涵', '郁晴', '郁雯', '詩涵', '詩婷', '詩芸', '詩穎', '品妤', '品蓁', '品萱'
  ]);
  return assertNoForbidden(addEnglishFields({
    certificateNo: `(115)${school.certificatePrefix}第 ${String(randomInt(1, 1000000)).padStart(6, '0')} 號`,
    issuePlace: school.issuePlace, unit: school.unit,
    name, studentId: `${type}${pad(entryYear % 100)}${department.collegeCode}${department.departmentCode}${department.groupCode}${pad(randomInt(1,100))}`,
    department: department.nameZh, departmentEn: department.nameEn,
    program: {B:'學士班',R:'碩士班',D:'博士班'}[type], degree: {B:'學士',R:'碩士',D:'博士'}[type],
    grade: `${['','一','二','三','四'][grade]}年級`,
    birthDate: `${gregorian - age}年${randomInt(1,13)}月${randomInt(1,29)}日`,
    enrollmentDate: `${gregorian}年9月`, expectedGraduationDate: `${gregorian + duration}年6月`,
    status: '在學中', academicTerm: '115學年度第1學期', issueDate: '2026年11月27日',
    schoolCode: school.code, schoolNameZh: school.schoolNameZh, schoolNameEn: school.schoolNameEn
  }));
}
function addEnglishFields(student) {
  return { ...student, nameEn: romanizeName(student.name),
    programEn: {學士班: "Bachelor's Program", 碩士班: "Master's Program", 博士班: 'Doctoral Program'}[student.program],
    academicTermEn: student.academicTerm.replace(/(\d+)學年度第(\d)學期/, (_, year, term) => `${Number(year) + 1911} Year ${term} semester`) };
}
module.exports = { randomStudent, randomSchool, assertNoForbidden, addEnglishFields };
