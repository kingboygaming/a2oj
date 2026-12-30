const fs=require('fs');
let s=fs.readFileSync('src/app/api/submissions/route.ts','utf8');
s=s.replace('log: "B�i n?p da v�o h�ng d?i ch?m."','log: "Bài nộp đã vào hàng đợi chấm."');
s=s.replace('log: "Kh�ng th? dua b�i v�o h�ng d?i ch?m l�c n�y. H? th?ng chua x�c nh?n worker da nh?n b�i."','log: "Không thể đưa bài vào hàng đợi chấm lúc này. Hệ thống chưa xác nhận worker đã nhận bài."');
s=s.replace('log: "Kh�ng th? dua b�i v�o h�ng d?i ch?m l�c n�y. Vui l�ng th? l?i ho?c li�n h? qu?n tr? vi�n."','log: "Không thể đưa bài vào hàng đợi chấm lúc này. Vui lòng thử lại hoặc liên hệ quản trị viên."');
fs.writeFileSync('src/app/api/submissions/route.ts',s,'utf8');
console.log('ok');
