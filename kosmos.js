// wspolny modul - polaczenie z rabbitem i exchange
const amqp = require('amqplib');

const EX = 'kosmos';

async function polacz() {
  const conn = await amqp.connect('amqp://localhost');
  const ch = await conn.createChannel();
  await ch.assertExchange(EX, 'topic', { durable: false });
  return ch;
}

const log = (kto, ...args) =>
  console.log(`[${new Date().toLocaleTimeString()}] [${kto}]`, ...args);

const wyslij = (ch, klucz, obj) =>
  ch.publish(EX, klucz, Buffer.from(JSON.stringify(obj)));

module.exports = { polacz, EX, log, wyslij };
