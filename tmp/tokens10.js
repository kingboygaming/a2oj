const crypto=require('crypto');
const secret='qa-phase10-secret';
for (const [name,id] of Object.entries({admin:'cmy1qpc2700007x6szhs3e9ei',student:'cmy1qpc2h00017x6s8u3dpcb6'})){
  const payload=`${id}.0`;
  const sig=crypto.createHmac('sha256',secret).update(payload).digest('hex');
  console.log(`${name}=${payload}.${sig}`);
}
