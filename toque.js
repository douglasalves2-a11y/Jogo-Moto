// só aparece em telas de toque
if (matchMedia('(pointer: coarse)').matches) {
  function botao(texto, tecla_, lado, distancia) {
    const b = document.createElement('div');
    b.textContent = texto;
    b.style.cssText = 'position:fixed;bottom:30px;width:70px;height:70px;border-radius:50%;' +
      'background:#0008;color:white;font:30px/70px sans-serif;text-align:center;' +
      'user-select:none;-webkit-user-select:none;touch-action:none;' +
      lado + ':' + distancia + 'px';
    document.body.appendChild(b);

    // o botão "finge" ser uma tecla do teclado
    const soltar = () => dispatchEvent(new KeyboardEvent('keyup', { code: tecla_ }));
    b.onpointerdown = () => dispatchEvent(new KeyboardEvent('keydown', { code: tecla_ }));
    b.onpointerup = () => { soltar(); if (audio) audio.resume(); };
    b.onpointercancel = soltar;
    b.oncontextmenu = e => e.preventDefault();
  }

  botao('◀', 'KeyA', 'left', 20);
  botao('▶', 'KeyD', 'left', 105);
  botao('▼', 'KeyS', 'right', 105);
  botao('▲', 'KeyW', 'right', 20);

  mapa.style.width = mapa.style.height = '110px'; // minimapa menor
}

// ajusta a imagem quando o celular é girado
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  tela.setSize(innerWidth, innerHeight);
});