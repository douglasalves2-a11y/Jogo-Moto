// SERVIDOR: distribui os papéis e repassa as mensagens
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(__dirname));

const vagas = { moto: null, policia: null };

io.on('connection', socket => {
  const papel = ['moto', 'policia'].find(p => !vagas[p]);
  if (!papel) return; // partida cheia: esse joga sozinho

  vagas[papel] = socket.id;
  socket.join('partida');
  socket.emit('papel', papel);
  console.log('entrou:', papel);
  if (vagas.moto && vagas.policia) io.to('partida').emit('comecar');

  socket.on('posicao', d => socket.to('partida').emit('posicao', d));
  socket.on('fim', texto => io.to('partida').emit('fim', texto));
  socket.on('disconnect', () => {
    vagas[papel] = null;
    console.log('saiu:', papel);
  });
});

const PORTA = process.env.PORT || 3000;
server.listen(PORTA, () => console.log('http://localhost:' + PORTA));
