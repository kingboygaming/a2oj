const crypto = require('crypto');
const secret = 'qa-phase9-secret';
const userId = process.argv[2];
const sessionVersion = 0;
const payload = `${userId}.${sessionVersion}`;
const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
console.log(`${payload}.${sig}`);
