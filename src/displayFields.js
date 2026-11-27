'use strict';
function slashDate(value) {
 const m = /^(\d{4})年(\d{1,2})月(\d{1,2})日$/.exec(value);
 if (!m) throw new Error('日期格式不合法');
 return `${m[1]}/${m[2].padStart(2,'0')}/${m[3].padStart(2,'0')}`;
}
function displayRows(data) {
 return [
 ['學號：','Student ID :',data.studentId],
 ['姓 名：','Name :',data.name,data.nameEn],
 ['出生日期：','Date of Birth :',slashDate(data.birthDate)],
 ['學制：','Degree :',data.program,data.programEn],
 ['系所：','Department :',data.department,data.departmentEn],
 ['年級：','Grade :',String('一二三四'.indexOf(data.grade[0])+1)],
 ['學年學期：','Semester :',data.academicTerm.replace(/(\d+)學年度第(\d)學期/,'$1 學年 $2 學期'),data.academicTermEn]
 ];
}
module.exports = { slashDate, displayRows };
