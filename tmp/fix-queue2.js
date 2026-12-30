const fs=require('fs');
let s=fs.readFileSync('src/app/api/submissions/route.ts','utf8');
const start = "    try {\n      const message = await enqueueSubmission(queued.id);";
const end = "      }\n    }\n  }\n\n  // Ch?m test:";
const i1=s.indexOf(start);
const i2=s.indexOf(end);
if(i1<0||i2<0||i2<=i1){ console.log('NOT FOUND', i1, i2); process.exit(1); }
const neu = `    try {
      const message = await enqueueSubmission(queued.id);
      return NextResponse.json(
        { ...queued, queueMessageId: message.messageId, log: "Bài nộp đã vào hàng đợi chấm." },
        { status: 202 },
      );
    } catch (queueError) {
      console.error("QStash enqueue failed; submission remains QUEUED for reconciliation:", queueError);
      await prisma.submission.update({
        where: { id: queued.id },
        data: {
          log: "Không thể đưa bài vào hàng đợi chấm lúc này. Hệ thống chưa xác nhận worker đã nhận bài.",
          judgeNextAttemptAt: new Date(Date.now() + 60_000),
          judgeStartedAt: null,
        },
      }).catch(() => undefined);
      return NextResponse.json(
        {
          ...queued,
          verdict: "QUEUED",
          queueError: true,
          log: "Không thể đưa bài vào hàng đợi chấm lúc này. Vui lòng thử lại hoặc liên hệ quản trị viên.",
        },
        { status: 503 },
      );
    }
  }`;
fs.writeFileSync('src/app/api/submissions/route.ts', s.slice(0,i1)+neu+s.slice(i2+6));
console.log('ok');
