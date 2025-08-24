const express = require('express');
const app = express();

app.use(express.json());

app.post('/webhook', (req, res) => {
  console.log('Webhook recebido:', req.body);
  res.send({ message: 'Webhook recebido com sucesso' });
});

app.listen(9000, () => console.log('Webhook rodando em http://localhost:9000/webhook'));
