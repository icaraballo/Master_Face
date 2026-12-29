// La versión del juego y lo que cambia en cada una (lo que ve quien juega al abrir una versión nueva).
// «+ » añadido, «~ » cambiado, «- » quitado; [] si no hay nada que contar. Al cerrar una versión se cambian esta
// entrada, version.json, la versión del pie de index.html y la de app-android (lo comprueba app-android/copiar-web.mjs).
// Usa la pieza común avisos-version.js, copia exacta de Vault_Proyectos/Comun/ (no se edita aquí).
(function () {
  var VERSION = '0.8';
  var NOVEDADES = {
    '0.8': [
      '+ Quince rasgos nuevos: caras, ojos, cejas, narices y bocas. Algunos se parecen mucho a los de antes.',
      '~ Cada persona tiene ahora pequeñas diferencias propias, que no se heredan.',
      '~ En Media y Difícil hay más parecidos engañosos.'
    ],
    '0.7': [
      '+ La app se actualiza desde Google Play: si hay una versión nueva, te la pide al abrir.'
    ],
    '0.6': [
      '+ Página de Privacidad, junto a la versión: qué guarda el juego (sólo en tu dispositivo) y qué no hace.',
      '+ Al abrir una versión nueva, aquí verás lo que ha cambiado.'
    ]
  };
  // Quien ya tenía estadísticas o un reto a medias viene de una versión anterior.
  function usuarioPrevio() {
    return ['master_face_v1', 'master_face_daily_progress_v1'].some(function (k) { return localStorage.getItem(k); });
  }
  AvisosVersion.iniciar({ app: 'master-face', nombre: 'Master Face', version: VERSION, novedades: NOVEDADES, usuarioPrevio: usuarioPrevio });
})();
