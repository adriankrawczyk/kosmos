// przewoznik - obsluguje 2 z 3 typow uslug
const { polacz, EX, log, wyslij } = require('./kosmos');

const nazwa = process.argv[2] || 'Przewoznik1';
const uslugi = (process.argv[3] || 'osoby,ladunek').split(',');

(async () => {
  const ch = await polacz();
  // prefetch(1) = jedno zlecenie naraz, dzieki temu rabbit wybiera
  // PIERWSZEGO WOLNEGO przewoznika gdy ich kilku obsluguje ten sam typ
  await ch.prefetch(1);

  // wlasna kolejka na wiadomosci od admina
  const adminQ = `q.przewoznik.${nazwa}`;
  await ch.assertQueue(adminQ, { durable: false });
  await ch.bindQueue(adminQ, EX, 'admin.przewoznicy');
  await ch.bindQueue(adminQ, EX, 'admin.wszyscy');
  ch.consume(adminQ, m => {
    const d = JSON.parse(m.content.toString());
    log(nazwa, `wiadomosc od admina: "${d.tresc}"`);
    ch.ack(m);
  });

  // dla kazdej swiadczonej uslugi - WSPOLDZIELONA kolejka
  // (kilku przewoznikow konsumuje z tej samej kolejki = work queue)
  for (const usluga of uslugi) {
    const q = `q.zlecenia.${usluga}`;
    await ch.assertQueue(q, { durable: false });
    await ch.bindQueue(q, EX, `zlecenie.${usluga}`);

    ch.consume(q, async m => {
      const z = JSON.parse(m.content.toString());
      log(nazwa, `<<< przyjmuje zlecenie ${z.agencja}#${z.nr} (${z.typ})`);

      // udajemy realizacje uslugi
      await new Promise(r => setTimeout(r, 700 + Math.random() * 600));

      // potwierdzenie wraca do konkretnej agencji
      wyslij(ch, `potwierdzenie.${z.agencja}`, {
        ...z, przewoznik: nazwa, status: 'wykonane'
      });
      log(nazwa, `--- wykonane ${z.agencja}#${z.nr}`);
      ch.ack(m);
    });
  }

  log(nazwa, `gotowy. swiadcze uslugi: ${uslugi.join(' + ')}`);
})();
