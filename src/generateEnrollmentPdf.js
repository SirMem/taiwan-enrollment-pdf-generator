'use strict';
const fs = require('node:fs');
const path = require('node:path');
const PDFDocument = require('pdfkit');
const { slashDate, displayRows } = require('./displayFields');
const { assertNoForbidden } = require('./randomStudent');

function registerFonts(doc) {
  for (const [alias, weight] of [['TC', 'Regular'], ['TC-Bold', 'Bold']]) {
    const fontPath = `/usr/share/fonts/opentype/noto/NotoSansCJK-${weight}.ttc`;
    if (!fs.existsSync(fontPath)) throw new Error(`找不到系統繁體中文字型：${fontPath}，請安裝 fonts-noto-cjk`);
    doc.registerFont(alias, fontPath, `NotoSansCJKtc-${weight}`);
  }
}

function generateEnrollmentPdf(data, outputPath, school) {
  return new Promise((resolve, reject) => {
    let stream;
    let doc;
    try {
      assertNoForbidden(data);
      if (!school || school.code !== data.schoolCode) throw new Error("學校配置不一致");
      assertNoForbidden(school, ['schoolNameZh', 'schoolNameEn', 'unit', 'issuePlace', 'title', 'titleEn', 'shortNameEn']);
      const rows = displayRows(data);
      fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
      doc = new PDFDocument({ size: 'A4', margin: 48, info: {
        Title: `${school.title}（開發測試樣本）`, Author: school.schoolNameEn,
        Subject: school.footerDisclaimer
      }});
      registerFonts(doc);
      stream = fs.createWriteStream(outputPath);
      stream.on('error', reject);
      stream.on('finish', () => resolve(outputPath));
      doc.on('error', error => { stream.destroy(); reject(error); });
      doc.pipe(stream);
      const width = doc.page.width;
      doc.image(path.join(__dirname, '../public/background.jpg'), 0, 0, {
        width: doc.page.width,
        height: doc.page.height,
      });
      const text = (value,x,y,size=11,options={}) => doc.font('TC').fontSize(size).fillColor('#000000').text(value,x,y,{width:width-100,lineBreak:false,...options});
      doc.font('TC-Bold').fontSize(25).fillColor('#000000').text(school.schoolNameZh,50,52,{width:width-100,align:'center',characterSpacing:2});
      text(school.schoolNameEn,50,96,13.5,{align:'center'});
      doc.font('TC-Bold').fontSize(17).text(school.title,50,123,{width:width-100,align:'center'});
      text(school.titleEn,50,154,13.5,{align:'center'});
      text('日期：',380,202); text('Date :',380,217);
      text(slashDate(data.issueDate),435,202,11,{width:110});
      rows.forEach(([zh,en,value,valueEn],index) => {
        const y=245+index*52;
        text(zh,50,y); text(en,50,y+15,10.5,{width:125});
        text(value,180,y+(valueEn?0:7.5),12,{width:365});
        if(valueEn) {
          let size=10.5;
          doc.font('TC');
          while(doc.fontSize(size).widthOfString(valueEn)>365 && size>8) size-=0.25;
          text(valueEn,180,y+15,size,{width:365,lineBreak:true});
        }
      });
      text('茲證明上述學生該學期在本校就讀',50,615,11);
      const certification=`The letter certifies that above student was enrolled in ${school.shortNameEn} at the designated semester`;
      text(certification,50,635,10,{width:width-100,lineBreak:true});
      doc.fillColor('#aa2222').fontSize(9).text(school.footerDisclaimer,50,711,{width:width-100});
      doc.fontSize(7).text('For academic system development only. This sample is not an official certificate.',50,728,{width:width-100});
      doc.end();
    } catch (error) {
      if (doc) doc.destroy();
      if (stream) stream.destroy();
      reject(error);
    }
  });
}
module.exports = { generateEnrollmentPdf };
