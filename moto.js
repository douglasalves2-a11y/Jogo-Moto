// MOTO: desenho, teclado e movimento
const moto = new THREE.Group();
moto.rotation.order = 'YXZ'; // primeiro vira, depois inclina
cena.add(moto);

function peca(largura, altura, comprimento, cor, y, z) {
  const bloco = new THREE.Mesh(
    new THREE.BoxGeometry(largura, altura, comprimento),
    new THREE.MeshLambertMaterial({ color: cor })
  );
  bloco.position.set(0, y, z);
  moto.add(bloco);
}

peca(0.4, 0.4, 1.4, 0xd62f2f, 0.25, 0);      // tanque
peca(0.5, 0.8, 0.35, 0x2b4a8b, 0.8, 0.2);    // piloto
peca(0.4, 0.4, 0.4, 0xffffff, 1.4, 0.1);     // capacete
peca(0.9, 0.08, 0.08, 0x999999, 0.65, -0.6); // guidão

for (const z of [-0.8, 0.8]) {
  const roda = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.2, 24),
    new THREE.MeshLambertMaterial({ color: 0x555555 })
  );
  roda.rotation.z = Math.PI / 2;
  roda.position.set(0, -0.1, z);
  moto.add(roda);
}

const tecla = {};
addEventListener('keydown', e => tecla[e.code] = true);
addEventListener('keyup', e => tecla[e.code] = false);

const CURVA = 0.05;
const ACELERACAO = 0.003;
let MAXIMA = 0.25; // a polícia usa um valor um pouco maior
const ATRITO = 0.99;
let velocidade = 0;

function atualizarMoto() {
  if (tecla['KeyW']) velocidade += ACELERACAO;
  if (tecla['KeyS']) velocidade -= ACELERACAO * 2; // freio

  velocidade *= ATRITO;
  velocidade = Math.max(0, Math.min(velocidade, MAXIMA));
  moto.translateZ(-velocidade);

  // para que lado está virando: 1, -1 ou 0
  let lado = 0;
  if (velocidade > 0.01) {
    if (tecla['KeyA']) lado = 1;
    if (tecla['KeyD']) lado = -1;
  }
  moto.rotation.y += lado * CURVA;
  moto.rotation.z += (lado * 0.5 - moto.rotation.z) * 0.5;
}
