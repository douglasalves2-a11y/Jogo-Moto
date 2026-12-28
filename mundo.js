// MUNDO: cena, câmera, luz, chão e prédios
const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 6, 8);

const tela = new THREE.WebGLRenderer();
tela.setSize(innerWidth, innerHeight);
document.body.appendChild(tela.domElement);

cena.add(new THREE.HemisphereLight(0xffffff, 0x333333, 1));

const chao = new THREE.GridHelper(400, 400);
chao.position.y = -0.5;
cena.add(chao);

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
