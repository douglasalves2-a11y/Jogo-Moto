const placar = document.createElement('div');
placar.style.cssText = 'position:fixed;top:12px;left:16px;color:white;font:32px sans-serif';
document.body.appendChild(placar);

const TEMPO_FUGA = 60;
let inicio = Date.now();

function reiniciar() {
  moto.position.set(0, 0, 0);
  moto.rotation.set(0, 0, 0);
  for (const v of viaturas) v.carro.position.set(v.x, 0, v.z);
  velocidade = 0;
  inicio = Date.now();
  for (const k in tecla) tecla[k] = false;
}

function quadro() {
  atualizarMoto();
  if (bateu(moto.position, 0.5)) reiniciar();

  atualizarPolicia();
  if (viaturas.some(v => v.carro.position.distanceTo(moto.position) < 1.8)) {
    alert('Você foi pego!');
    reiniciar();
  }

  const resta = TEMPO_FUGA - Math.floor((Date.now() - inicio) / 1000);
  placar.textContent = 'Fuga: ' + resta + ' s';
  if (resta <= 0) {
    alert('Você escapou! 🏁');
    reiniciar();
  }

  const atras = moto.localToWorld(new THREE.Vector3(0, 4, 6));
  camera.position.lerp(atras, 0.02);
  camera.lookAt(moto.position);
  tela.render(cena, camera);
  requestAnimationFrame(quadro);
}

quadro();