// REDE: descobre o papel e mostra o outro jogador
const socket = window.io ? io() : null;
let papel = 'moto';
let emDupla = false;
let outro = null;       // desenho do outro jogador
let sireneRede = null;

if (socket) {
  socket.on('papel', p => {
    papel = p;
    if (p === 'policia') {
      outro = moto.clone();          // o outro é a moto
      cena.add(outro);
      const v = criarViatura(0, 0, 0);
      moto.clear();                  // eu deixo de ser moto
      moto.add(v.carro);             // e viro viatura
      sireneRede = v.sirene;
      MAXIMA = 0.27;
    } else {
      const v = criarViatura(0, 20, 0);
      outro = v.carro;               // o outro é a viatura
      sireneRede = v.sirene;
    }
    outro.visible = false;
    reiniciar();
  });

  socket.on('comecar', () => {
    emDupla = true;
    for (const v of viaturas) cena.remove(v.carro); // tira a polícia do computador
    viaturas.length = 0;
    outro.visible = true;
    reiniciar();
    avisar('Valendo!');
    rodadas = 0;
pintarCeu();
  });

  socket.on('posicao', d => {
    if (!outro) return;
    outro.position.set(d.x, 0, d.z);
    outro.rotation.set(0, d.y, d.inclina, 'YXZ');
  });

  socket.on('fim', texto => {
  contarRodada();   // essa linha faz a polícia contar
  avisar(texto);
  reiniciar();
});
}

function atualizarRede() {
  if (sireneRede) {
    sireneRede.material.color.set(Math.floor(Date.now() / 200) % 2 ? 0xff0000 : 0x0000ff);
  }
  if (socket && outro) socket.emit('posicao', {
    x: moto.position.x, z: moto.position.z,
    y: moto.rotation.y, inclina: moto.rotation.z
  });
}
