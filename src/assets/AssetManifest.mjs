/**
 * Первый проверочный ассет из пользовательского архива World_Textures.
 * Bonfire_01-Sheet.png: 128x32, четыре кадра 32x32.
 */
export const ASSET_MANIFEST = Object.freeze({
  bonfire: Object.freeze({
    src: '../assets/textures/bonfire/Bonfire_01-Sheet.png',
    frameWidth: 32,
    frameHeight: 32,
    animations: Object.freeze({
      idle: Object.freeze({
        startFrame: 0,
        frameCount: 4,
        frameDurationMs: 100,
        loop: true
      })
    })
  })
});
