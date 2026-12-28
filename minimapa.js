const mapa = document.createElement('canvas');
mapa.width = mapa.height = 200;
mapa.style.cssText = 'position:fixed;top:12px;right:12px;background:#222c;border-radius:8px';
document.body.appendChild(mapa);
const pincel = mapa.getContext('2d');

// desenha um quadrado na posição do mundo
function ponto(pos, cor, tamanho) {
  pincel.fillStyle = cor;
  pincel.fillRect(pos.x + 100 - tamanho / 2, pos.z + 100 - tamanho / 2, tamanho, tamanho);
}

function desenharMapa() {
  pincel.clearRect(0, 0, 200, 200); // apaga o desenho anterior

  for (const p of predios) ponto(p.position, '#777', 12);
  for (const v of viaturas) ponto(v.carro.position, '#3b82f6', 7);

  const souMoto = papel === 'moto';
  ponto(moto.position, souMoto ? '#ef4444' : '#3b82f6', 7); // eu
  if (emDupla) ponto(outro.position, souMoto ? '#3b82f6' : '#ef4444', 7);
}