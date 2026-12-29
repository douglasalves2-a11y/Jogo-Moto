// MUNDO: cena, câmera, luz, chão e prédios
const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 6, 8);

const tela = new THREE.WebGLRenderer();
tela.setSize(innerWidth, innerHeight);
document.body.appendChild(tela.domElement);

cena.add(new THREE.HemisphereLight(0xffffff, 0x333333, 1));

function placa(largura, comprimento, cor, x, y, z) {
  const p = new THREE.Mesh(
    new THREE.BoxGeometry(largura, 0.1, comprimento),
    new THREE.MeshLambertMaterial({ color: cor })
  );
  p.position.set(x, y, z);
  cena.add(p);
}

placa(200, 200, 0x3b3f45, 0, -0.55, 0); // asfalto

// faixas amarelas no meio das ruas, nos dois sentidos
for (let rua = -90; rua <= 90; rua += 30) {
  for (let i = -96; i <= 96; i += 8) {
    placa(0.3, 3, 0xf2c230, rua, -0.49, i);
    placa(3, 0.3, 0xf2c230, i, -0.49, rua);
  }
}

const predios = [];
for (let x = -75; x <= 75; x += 30) {
  for (let z = -75; z <= 75; z += 30) {
    const altura = 4 + Math.random() * 8;
    const predio = new THREE.Mesh(
      new THREE.BoxGeometry(12, altura, 12),
      new THREE.MeshLambertMaterial({ color: 0xc96f4a })
    );
    predio.position.set(x, altura / 2 - 0.5, z);
    cena.add(predio);
    predios.push(predio);
  }
}

// a posição está dentro de algum prédio?
function bateu(pos, folga) {
  return predios.some(p =>
    Math.abs(pos.x - p.position.x) < 6 + folga &&
    Math.abs(pos.z - p.position.z) < 6 + folga);
}

let rodadas = 0;

function pintarCeu() {
  // grupos de 3 rodadas: 0 = dia, 1 = noite, 2 = dia...
  const noite = Math.floor(rodadas / 3) % 2 === 1;
  const cor = noite ? 0x1d2733 : 0x87ceeb;
  cena.background = new THREE.Color(cor);
  cena.fog = new THREE.Fog(cor, 40, 140);
}

function contarRodada() {
  rodadas++;
  pintarCeu();
}

pintarCeu(); // começa de dia
// desenha um pedaço de parede com 4 janelas
function fachada(corParede) {
  const desenho = document.createElement('canvas');
  desenho.width = desenho.height = 64;
  const p = desenho.getContext('2d');

  p.fillStyle = corParede;
  p.fillRect(0, 0, 64, 64);
  p.fillStyle = '#2b3a4a'; // vidro
  for (const x of [8, 40]) {
    for (const y of [8, 40]) p.fillRect(x, y, 16, 18);
  }

  const textura = new THREE.CanvasTexture(desenho);
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  return textura;
}

const CORES = ['#c96f4a', '#3f38c8', '#3ebc9f', '#cc34c2'];
const telhado = new THREE.MeshLambertMaterial({ color: 0x55555f });

predios.forEach((predio, i) => {
  const textura = fachada(CORES[i % CORES.length]);
  textura.repeat.set(3, Math.round(predio.geometry.parameters.height / 2));
  const parede = new THREE.MeshLambertMaterial({ map: textura });
  // ordem dos lados: direita, esquerda, cima, baixo, frente, trás
  predio.material = [parede, parede, telhado, telhado, parede, parede];
});
// imagem preta, com luz só em algumas janelas
function luzes() {
  const desenho = document.createElement('canvas');
  desenho.width = desenho.height = 64;
  const p = desenho.getContext('2d');

  p.fillStyle = '#000';
  p.fillRect(0, 0, 64, 64);
  p.fillStyle = '#ffd27f'; // luz amarelada
  p.fillRect(8, 8, 16, 18);
  p.fillRect(40, 40, 16, 18);

  const textura = new THREE.CanvasTexture(desenho);
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  return textura;
}

const paredes = predios.map(p => p.material[0]);
for (const parede of paredes) {
  parede.emissiveMap = luzes();
  parede.emissive.set(0xffffff);
}

function acenderJanelas() {
  const noite = Math.floor(rodadas / 3) % 2 === 1;
  for (const parede of paredes) parede.emissiveIntensity = noite ? 1 : 0;
}