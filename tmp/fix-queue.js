const fs=require('fs');
let s=fs.readFileSync('src/app/api/submissions/route.ts','utf8');
const old = `    try {
      const message = await enqueueSubmission(queued.id);
      return NextResponse.json(
        { ...queued, queueMessageId: message.messageId, log: "B�i n?p da v�o h�ng d?i ch?m." },
        { status: 202 },
      );
    } catch (queueError) {
      console.warn("QStash could not accept the submission; grading synchronously:", queueError);
      await prisma.submission.update({
        where: { id: queued.id },
        data: { verdict: "RUNNING", judgeStartedAt: new Date() },
      });

      try {
        const { result, totalTests } = await gradeStoredSubmission(queued.id);
        const completed = await completeSubmission(queued.id, result, serializeJudgeResults(result, totalTests));
        return NextResponse.json(
          { ...completed.submission, log: result.log, queueFallback: true, gachaReward: completed.reward },
          { status: 201 },
        );
      } catch (gradingError) {
        const message = gradingError instanceof Error ? gradingError.message : String(gradingError);
        const result = {
          verdict: "RTE" as const,
          score: 0,
          timeMs: 0,
          log: \`QStash kh�ng nh?n du?c b�i v� m�y ch?m tr?c ti?p g?p l?i: \${message}\`.slice(0, 4000),
          testResults: [],
        };
        const updated = await prisma.submission.update({
          where: { id: queued.id },
          data: {
            verdict: result.verdict,
            score: result.score,
            timeMs: result.timeMs,
            log: serializeJudgeResults(result, 0),
            judgeStartedAt: null,
          },
          include: { problem: { select: { slug: true, title: true } } },
        });
        return NextResponse.json(
          { ...updated, log: result.log, queueFallback: true },
          { status: 201 },
        );
      }
    }`;
if(!s.includes(old)){ console.log('NOT FOUND'); process.exit(1); }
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
    }`;
fs.writeFileSync('src/app/api/submissions/route.ts', s.replace(old, neu));
console.log('ok');
