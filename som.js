let audio = null;
let mudo = false;
let toqueSirene, volSirene, toqueMotor, volMotor;

// um "instrumento": um tom ligado a um controle de volume
function criarSom(tipo) {
  const tom = audio.createOscillator();
  const volume = audio.createGain();
  tom.type = tipo;
  volume.gain.value = 0;
  tom.connect(volume).connect(audio.destination);
  tom.start();
  return [tom, volume];
}

// o navegador só libera som depois de uma tecla ou clique
addEventListener('keydown', e => {
  if (!audio) {
    audio = new AudioContext();
    [toqueSirene, volSirene] = criarSom('triangle');
    [toqueMotor, volMotor] = criarSom('sawtooth');
  }
  if (e.code === 'KeyM') mudo = !mudo;
});

function atualizarSom() {
  if (!audio) return;

  // distância até a polícia mais próxima (a polícia está em cima da sirene)
  let distancia = papel === 'policia' ? 0 : Infinity;
  for (const v of viaturas) distancia = Math.min(distancia, v.carro.position.distanceTo(moto.position));
  if (emDupla && papel === 'moto') distancia = outro.position.distanceTo(moto.position);

  // sirene: troca de nota a cada meio segundo, mais alta quanto mais perto
  toqueSirene.frequency.value = Math.floor(Date.now() / 500) % 2 ? 960 : 720;
  volSirene.gain.value = mudo ? 0 : Math.max(0, 1 - distancia / 60) * 0.15;

  // motor: fica mais agudo quando acelera
  toqueMotor.frequency.value = 50 + velocidade * 500;
  volMotor.gain.value = mudo ? 0 : 0.04;
}