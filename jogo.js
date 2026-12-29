// JOGO: regras, cronômetro e loop principal
const placar = document.createElement('div');
placar.style.cssText = 'position:fixed;top:12px;left:16px;color:white;font:32px sans-serif';
document.body.appendChild(placar);

const TEMPO_FUGA = 60;
let inicio = Date.now();
let aviso = '';
let avisoAte = 0;

function avisar(texto) {
  aviso = texto;
  avisoAte = Date.now() + 3000;
}

function reiniciar() {
  moto.position.set(0, 0, papel === 'policia' ? 20 : 0);
  moto.rotation.set(0, 0, 0);
  for (const v of viaturas) v.carro.position.set(v.x, 0, v.z);
  if (outro) outro.position.set(0, 0, papel === 'policia' ? 0 : 20);
  velocidade = 0;
  inicio = Date.now();
}

// fim de rodada: em dupla, o servidor avisa os dois
function terminar(texto) {
  if (emDupla) socket.emit('fim', texto);
  else { avisar(texto); contarRodada(); }
  reiniciar();
}

function quadro() {
  atualizarMoto();
  if (papel === 'policia') moto.rotation.z = 0; // carro não inclina

  if (bateu(moto.position, 0.5)) {
    if (papel === 'policia') { moto.position.set(0, 0, 20); velocidade = 0; }
    else terminar('A moto bateu!');
  }

  atualizarPolicia();
  atualizarRede();
  desenharMapa();
  atualizarSom();
  acenderJanelas();

  const resta = Math.max(0, TEMPO_FUGA - Math.floor((Date.now() - inicio) / 1000));

  // só a moto é o juiz, para não haver dois resultados
  if (papel === 'moto' && Date.now() - inicio > 2000) {
    const pego = viaturas.some(v => v.carro.position.distanceTo(moto.position) < 1.8) ||
      (emDupla && outro.position.distanceTo(moto.position) < 1.8);
    if (pego) terminar('A polícia pegou!');
    else if (resta === 0) terminar('A moto escapou!');
  }

  const quem = papel === 'policia' ? 'Polícia' : 'Moto';
  placar.textContent = quem + ' | ' + resta + ' s ' + (Date.now() < avisoAte ? '| ' + aviso : '');

  const atras = moto.localToWorld(new THREE.Vector3(0, 4, 6));
  camera.position.lerp(atras, 0.02);
  camera.lookAt(moto.position);
  tela.render(cena, camera);
  requestAnimationFrame(quadro);
}

quadro();
