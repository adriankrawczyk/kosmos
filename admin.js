// administrator - dostaje kopie wszystkiego, moze rozsylac wiadomosci
const { polacz, EX, log, wyslij } = require('./kosmos');
const readline = require('readline');

(async () => {
  const ch = await polacz();
  const q = 'q.admin';

  // # = wildcard, dostajemy KAZDA wiadomosc z systemu
  await ch.assertQueue(q, { durable: false });
  await ch.bindQueue(q, EX, '#');

  ch.consume(q, m => {
    const rk = m.fields.routingKey;
    log('ADMIN-LOG', `(${rk}) ${m.content.toString()}`);
    ch.ack(m);
  });

  console.log('\n========= KONSOLA ADMINISTRATORA =========');
  console.log(' a <tresc>  -> wszystkim agencjom');
  console.log(' p <tresc>  -> wszystkim przewoznikom');
  console.log(' w <tresc>  -> wszystkim (agencje + przewoznicy)');
  console.log('==========================================\n');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const klucze = { a: 'admin.agencje', p: 'admin.przewoznicy', w: 'admin.wszyscy' };

  rl.on('line', line => {
    const tryb = line[0];
    const tresc = line.slice(2).trim();
    const klucz = klucze[tryb];
    if (!klucz || !tresc) return console.log('uzyj: a/p/w <tresc>');
    wyslij(ch, klucz, { od: 'ADMIN', tresc });
    log('ADMIN', `>>> wyslano (${klucz}): "${tresc}"`);
  });
})();
