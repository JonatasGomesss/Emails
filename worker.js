const amqp = require('amqplib');
const pool = require('./db');
const nodemailer = require('nodemailer');
const axios = require('axios');

const QUEUE = 'emails_para_envio';
const WEBHOOK_URL = 'http://localhost:9000/webhook'; // pode ser teste local

// Configuração do MailHog
const transporter = nodemailer.createTransport({
  host: 'localhost',
  port: 1025,
  secure: false,
});

async function startWorker() {
  const conn = await amqp.connect('amqp://user:password@localhost');
  const channel = await conn.createChannel();
  await channel.assertQueue(QUEUE, { durable: true });

  console.log('Worker rodando, esperando e-mails...');

  channel.consume(QUEUE, async (msg) => {
    if (msg !== null) {
      const email = JSON.parse(msg.content.toString());

      try {
        // 1️⃣ Salvar no banco
        const result = await pool.query(
          'INSERT INTO emails (from_email, to_email, subject, body) VALUES ($1,$2,$3,$4) RETURNING id',
          [email.from, email.to, email.subject, email.body]
        );
        const emailId = result.rows[0].id;

        // 2️⃣ Enviar e-mail
        await transporter.sendMail({
          from: email.from,
          to: email.to,
          subject: email.subject,
          text: email.body,
        });

        // 3️⃣ Atualizar status
        await pool.query('UPDATE emails SET status=$1 WHERE id=$2', ['enviado', emailId]);

        // 4️⃣ Notificar webhook
        await axios.post(WEBHOOK_URL, { id: emailId, status: 'enviado' });

        console.log(`E-mail enviado: ${emailId}`);
        channel.ack(msg);
      } catch (err) {
        console.error('Erro no worker:', err);
        channel.nack(msg, false, true); // reencaminha para fila
      }
    }
  });

  
}


startWorker();
