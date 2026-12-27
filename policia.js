// POLÍCIA: viatura, sirene e perseguição
const viatura = new THREE.Group();
viatura.position.set(0, 0, 20);
cena.add(viatura);

viatura.add(new THREE.Mesh(
  new THREE.BoxGeometry(1.4, 0.6, 2.6),
  new THREE.MeshLambertMaterial({ color: 0xffffff })
));

const sirene = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 0.25, 0.3),
  new THREE.MeshBasicMaterial({ color: 0xff0000 })
);
sirene.position.y = 0.45;
viatura.add(sirene);

function atualizarPolicia() {
  sirene.material.color.set(Math.floor(Date.now() / 200) % 2 ? 0xff0000 : 0x0000ff);

  viatura.lookAt(moto.position);
  const a = viatura.position.clone();  // onde estava
  viatura.translateZ(0.2);
  const d = viatura.position.clone();  // para onde ia
  if (bateu(viatura.position, 1)) viatura.position.set(d.x, 0, a.z); // desliza em x
  if (bateu(viatura.position, 1)) viatura.position.set(a.x, 0, d.z); // ou em z
  if (bateu(viatura.position, 1)) viatura.position.copy(a);          // ou para
}
