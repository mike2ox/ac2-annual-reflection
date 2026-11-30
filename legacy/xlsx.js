/* Small, dependency-free XLSX writer for personal records. Text is stored as text, never formulas. */
(() => {
  'use strict';
  const encoder = new TextEncoder();
  const xml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
  const column = index => {let name='';for(let n=index+1;n;n=Math.floor((n-1)/26))name=String.fromCharCode(65+(n-1)%26)+name;return name};
  const sheet = rows => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows.map((row,y)=>`<row r="${y+1}">${row.map((value,x)=>{
    const ref=`${column(x)}${y+1}`;
    return typeof value==='number'&&Number.isFinite(value)?`<c r="${ref}"><v>${value}</v></c>`:`<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`;
  }).join('')}</row>`).join('')}</sheetData></worksheet>`;
  const crcTable=Array.from({length:256},(_,i)=>{let crc=i;for(let j=0;j<8;j++)crc=crc&1?0xedb88320^(crc>>>1):crc>>>1;return crc>>>0});
  const crc32=bytes=>{let crc=0xffffffff;for(const byte of bytes)crc=crcTable[(crc^byte)&255]^(crc>>>8);return (crc^0xffffffff)>>>0};
  const header=(length,write)=>{const bytes=new Uint8Array(length),view=new DataView(bytes.buffer);write(view);return bytes};
  function zip(files){
    const parts=[],central=[];let offset=0;
    for(const [name,content] of files){
      const filename=encoder.encode(name),data=encoder.encode(content),crc=crc32(data);
      const local=header(30,v=>{v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(8,0,true);v.setUint16(10,0,true);v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,filename.length,true)});
      parts.push(local,filename,data);
      const entry=header(46,v=>{v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x800,true);v.setUint16(10,0,true);v.setUint16(12,0,true);v.setUint16(14,33,true);v.setUint32(16,crc,true);v.setUint32(20,data.length,true);v.setUint32(24,data.length,true);v.setUint16(28,filename.length,true);v.setUint32(42,offset,true)});
      central.push(entry,filename);offset+=local.length+filename.length+data.length;
    }
    const centralSize=central.reduce((total,part)=>total+part.length,0);
    const end=header(22,v=>{v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true)});
    return new Blob([...parts,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  function createRecordsXlsx(record,stepNames){
    const cards=[['번호','월','앞면 · 사건','뒷면 · 교훈','선택한 카드','카드 색상','디자인'],...record.cards.map((card,i)=>[i+1,card.month||'',card.front,card.back,record.selectedIds.includes(card.id)?'예':'',card.color,card.design||'plain'])];
    const next=[['번호','제목','부제','뒷면','카드 색상','디자인'],...(record.nextCards||[]).map((card,i)=>[i+1,card.title,card.subtitle,card.detail,card.color,card.design||'plain'])];
    const settings=[['항목','값'],['회고 연도',record.year],['시간 설정',record.timerPreset==='first'?'처음이에요':record.timerPreset==='experienced'?'익숙해요':'직접 설정'],...[1,2,4].map(i=>[`${stepNames[i]} (분)`,record.timerMinutes[i]])];
    return zip([
      ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
      ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="올해 카드" sheetId="1" r:id="rId1"/><sheet name="내년 시작 카드" sheetId="2" r:id="rId2"/><sheet name="시간 설정" sheetId="3" r:id="rId3"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/></Relationships>'],
      ['xl/worksheets/sheet1.xml',sheet(cards)],
      ['xl/worksheets/sheet2.xml',sheet(next)],
      ['xl/worksheets/sheet3.xml',sheet(settings)]
    ]);
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={createRecordsXlsx};
  if(typeof window!=='undefined')window.createRecordsXlsx=createRecordsXlsx;
})();
