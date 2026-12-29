// MODELOS 3D: troca os blocos pela moto e pela viatura
const sol = new THREE.DirectionalLight(0xffffff, 0.8);
sol.position.set(20, 40, 10);
cena.add(sol);

// lê um .glb, ajusta o comprimento, centraliza e apoia no chão
function carregar(nome, comprimento, giro, pronto) {
  new THREE.GLTFLoader().load(nome, arquivo => {
    const modelo = arquivo.scene;
    // clareia as cores, uma vez por material (várias peças usam o mesmo)
    const materiais = new Set();
    modelo.traverse(o => { if (o.isMesh) materiais.add(o.material); });
    materiais.forEach(m => m.color.convertLinearToSRGB());
    modelo.rotation.y = giro;

    let caixa = new THREE.Box3().setFromObject(modelo);
    const tamanho = caixa.getSize(new THREE.Vector3());
    modelo.scale.setScalar(comprimento / Math.max(tamanho.x, tamanho.z));

    caixa = new THREE.Box3().setFromObject(modelo);
    const centro = caixa.getCenter(new THREE.Vector3());
    modelo.position.set(-centro.x, -0.5 - caixa.min.y, -centro.z);

    const grupo = new THREE.Group();
    grupo.add(modelo);
    pronto(grupo);
  }, undefined, erro => console.error('Não carregou ' + nome, erro));
}

// ----- PILOTO -----
// x = lado, y = altura, z = frente (negativo) ou trás
function montarPiloto(grupo) {
  const material = cor => new THREE.MeshLambertMaterial({ color: cor });

  function peca(geometria, cor, x, y, z) {
    const m = new THREE.Mesh(geometria, material(cor));
    m.position.set(x, y, z);
    grupo.add(m);
    return m;
  }

  // uma barra que liga o ponto a ao ponto b (braços, pernas e tronco)
  function barra(a, b, largura, espessura, cor) {
    const de = new THREE.Vector3(...a);
    const ate = new THREE.Vector3(...b);
    const meio = de.clone().add(ate).multiplyScalar(0.5);
    const geometria = new THREE.BoxGeometry(largura, espessura, de.distanceTo(ate));
    peca(geometria, cor, meio.x, meio.y, meio.z).lookAt(ate);
  }

  const JAQUETA = 0x2b4a8b, CALCA = 0x222831, PRETO = 0x111111;

  barra([0, 0.45, 0.32], [0, 0.95, 0.02], 0.38, 0.24, JAQUETA); // tronco inclinado

  for (const lado of [-1, 1]) {
    barra([0.23 * lado, 0.9, 0.03], [0.32 * lado, 0.72, -0.25], 0.11, 0.11, JAQUETA); // braço
    barra([0.32 * lado, 0.72, -0.25], [0.34 * lado, 0.67, -0.58], 0.09, 0.09, JAQUETA); // antebraço
    peca(new THREE.SphereGeometry(0.065, 10, 8), PRETO, 0.34 * lado, 0.67, -0.6);     // mão
    barra([0.15 * lado, 0.45, 0.32], [0.25 * lado, 0.42, -0.14], 0.15, 0.15, CALCA);  // coxa
    barra([0.25 * lado, 0.42, -0.14], [0.25 * lado, 0.0, 0.0], 0.12, 0.12, CALCA);    // canela
    peca(new THREE.BoxGeometry(0.13, 0.1, 0.24), PRETO, 0.25 * lado, -0.03, -0.05);   // bota
  }

  peca(new THREE.SphereGeometry(0.2, 20, 16), 0xf5f5f5, 0, 1.18, -0.06);   // capacete
  peca(new THREE.BoxGeometry(0.26, 0.1, 0.08), PRETO, 0, 1.19, -0.23);     // viseira
}

// ----- MOTO -----
const blocos = new THREE.Group();
blocos.name = 'visualMoto';
while (moto.children.length) blocos.add(moto.children[0]);
moto.add(blocos);

carregar('moto.glb', 2.3, Math.PI / 2, grupo => {
  montarPiloto(grupo);

  const lugares = [];
  cena.traverse(o => { if (o.name === 'visualMoto') lugares.push(o); });
  for (const lugar of lugares) {
    lugar.clear();
    lugar.add(grupo.clone());
  }
});

// ----- VIATURAS -----
// a do computador anda com a frente em +z; a de um jogador, em -z
let modeloPolicia = null;
const carros = [];

function vestir({ viatura, giro }) {
  if (!modeloPolicia) return; // ainda carregando
  viatura.carro.clear();
  const corpo = modeloPolicia.clone();
  corpo.rotation.y = giro;
  viatura.carro.add(corpo, viatura.sirene);
  viatura.sirene.scale.set(0.8, 0.6, 0.6);
  viatura.sirene.position.set(0, 0.45, giro ? 0.3 : -0.3);
}

function registrar(viatura, giro) {
  const item = { viatura, giro };
  carros.push(item);
  vestir(item);
}

// as viaturas que já existem são do computador
for (const v of viaturas) registrar(v, 0);

// as criadas depois (no multiplayer) são de um jogador
const criarBasica = criarViatura;
criarViatura = function (x, z, rapidez) {
  const v = criarBasica(x, z, rapidez);
  registrar(v, Math.PI);
  return v;
};

carregar('policia.glb', 2.8, 0, grupo => {
  modeloPolicia = grupo;
  carros.forEach(vestir);
});