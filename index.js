const express = require('express');
const amqp = require('amqplib');

const app = express();
app.use(express.json());

const QUEUE = 'emails_para_envio';
let channel;

// Conectar na fila RabbitMQ
async function connectQueue() {
  const conn = await amqp.connect('amqp://user:password@localhost');
  channel = await conn.createChannel();
  await channel.assertQueue(QUEUE, { durable: true });
}
connectQueue();

// Endpoint REST para receber e-mails
app.post('/emails', async (req, res) => {
  const email = req.body;

  // Validação simples
  if (!email.from || !email.to || !email.subject || !email.body) {
    return res.status(400).send('Dados incompletos');
  }

  // Publica na fila
  channel.sendToQueue(QUEUE, Buffer.from(JSON.stringify(email)), { persistent: true });

  res.send({ message: 'E-mail recebido e colocado na fila' });
});

// Rodar a API
app.listen(3000, () => console.log('API rodando em http://localhost:3000'));

