// cria uma viatura na posição (x, z) com sua velocidade
function criarViatura(x, z, rapidez) {
  const carro = new THREE.Group();
  carro.position.set(x, 0, z);
  cena.add(carro);

  carro.add(new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.6, 2.6),
    new THREE.MeshLambertMaterial({ color: 0xffffff })
  ));

  const sirene = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.25, 0.3),
    new THREE.MeshBasicMaterial({ color: 0xff0000 })
  );
  sirene.position.y = 0.45;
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