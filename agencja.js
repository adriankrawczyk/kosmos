// agencja kosmiczna - wysyla zlecenia, odbiera potwierdzenia
const { polacz, EX, log, wyslij } = require('./kosmos');

const nazwa = process.argv[2] || 'AgencjaA';
const TYPY = ['osoby', 'ladunek', 'satelita'];
let nrZlecenia = 1;

(async () => {
  const ch = await polacz();
  const q = `q.agencja.${nazwa}`;

  // wlasna kolejka: potwierdzenia + wiadomosci od admina
  await ch.assertQueue(q, { durable: false });
  await ch.bindQueue(q, EX, `potwierdzenie.${nazwa}`);
  await ch.bindQueue(q, EX, 'admin.agencje');
  await ch.bindQueue(q, EX, 'admin.wszyscy');

  ch.consume(q, msg => {
    const dane = JSON.parse(msg.content.toString());
    const rk = msg.fields.routingKey;
    if (rk.startsWith('potwierdzenie'))
      log(nazwa, `potwierdzenie zlecenia #${dane.nr} (${dane.typ}) od ${dane.przewoznik}`);
    else
      log(nazwa, `wiadomosc od admina: "${dane.tresc}"`);
    ch.ack(msg);
  });

  log(nazwa, `start, wysylam zlecenia co ~3s...`);

  // zlecenia leca losowo
  setInterval(() => {
    const typ = TYPY[Math.floor(Math.random() * TYPY.length)];
    const z = { agencja: nazwa, nr: nrZlecenia++, typ };
    wyslij(ch, `zlecenie.${typ}`, z);
    log(nazwa, `>>> zlecenie #${z.nr}: ${typ}`);
  }, 3000);
})();
