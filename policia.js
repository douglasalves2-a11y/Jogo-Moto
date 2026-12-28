// cria uma viatura na posição (x, z) com sua velocidade
function criarViatura(x, z, rapidez) {
  const carro = new THREE.Group();
  carro.position.set(x, 0, z);
  cena.add(carro);

  function parte(geometria, cor, px, py, pz) {
    const m = new THREE.Mesh(geometria, new THREE.MeshLambertMaterial({ color: cor }));
    m.position.set(px, py, pz);
    carro.add(m);
    return m;
  }

  parte(new THREE.BoxGeometry(1.4, 0.5, 2.8), 0x111111, 0, 0.05, 0);   // carroceria
  parte(new THREE.BoxGeometry(1.42, 0.4, 1.2), 0xffffff, 0, 0.05, 0);  // portas
  parte(new THREE.BoxGeometry(1.2, 0.45, 1.4), 0x6fa8c9, 0, 0.52, 0);  // vidros
  parte(new THREE.BoxGeometry(1.22, 0.08, 1.2), 0xffffff, 0, 0.78, 0); // teto

  const pneu = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 16);
  for (const px of [-0.7, 0.7]) {
    for (const pz of [-0.9, 0.9]) {
      parte(pneu, 0x222222, px, -0.15, pz).rotation.z = Math.PI / 2;
    }
  }

  const sirene = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.2, 0.3),
    new THREE.MeshBasicMaterial({ color: 0xff0000 })
  );
  sirene.position.y = 0.92;
  carro.add(sirene);

  return { carro, sirene, x, z, rapidez };
}
const viaturas = [
  criarViatura(0, 20, 0.2),
  criarViatura(-60, 0, 0.17),
  criarViatura(60, 0, 0.15)
];

function atualizarPolicia() {
  const cor = Math.floor(Date.now() / 200) % 2 ? 0xff0000 : 0x0000ff;

  for (const { carro, sirene, rapidez } of viaturas) {
    sirene.material.color.set(cor);
    carro.lookAt(moto.position);
    const a = carro.position.clone();
    carro.translateZ(rapidez);
    const d = carro.position.clone();
    if (bateu(carro.position, 1)) carro.position.set(d.x, 0, a.z);
    if (bateu(carro.position, 1)) carro.position.set(a.x, 0, d.z);
    if (bateu(carro.position, 1)) carro.position.copy(a);
  }
}