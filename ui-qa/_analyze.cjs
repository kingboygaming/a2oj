const fs=require('fs');
for (const dir of ['ui-qa/round2-after','ui-qa/round2-baseline']) {
  if(!fs.existsSync(dir+'/results.json')) continue;
  const d=JSON.parse(fs.readFileSync(dir+'/results.json','utf8'));
  console.log('\n==',dir, d.routeCount,'routes ==');
  const R=d.results;
  console.log('results',R.length,'failures',R.filter(r=>r.failure).length);
  console.log('overflow:',R.filter(r=>r.metrics?.horizontalOverflow).map(r=>r.slug).join(', ')||'none');
  const clip=R.flatMap(r=>(r.metrics?.clippedText||[]).map(c=>({slug:r.slug,...c}))).slice(0,12);
  console.log('clipped sample:',clip);
  const small=R.flatMap(r=>(r.metrics?.smallTargets||[]).map(c=>({slug:r.slug,...c}))).slice(0,10);
  console.log('small targets sample:',small);
  const a11y=R.filter(r=>r.a11y).map(r=>({slug:r.slug,v:r.a11y.violations}));
  console.log('a11y:',JSON.stringify(a11y).slice(0,1200));
  console.log('console errs:',R.filter(r=>(r.consoleErrors||[]).length||(r.pageErrors||[]).length).map(r=>({slug:r.slug,c:r.consoleErrors,p:r.pageErrors})).slice(0,5));
}
