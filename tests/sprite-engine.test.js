const { test } = require('node:test');
const assert = require('node:assert/strict');

test('Animation advances by delta time and loops without FPS dependence', async () => {
  const { Animation } = await import('../src/rendering/Animation.mjs');
  const animation = new Animation({
    name: 'fire',
    startFrame: 0,
    frameCount: 4,
    frameDurationMs: 100,
    loop: true
  });

  animation.update(250);
  assert.equal(animation.frameIndex, 2);
  animation.update(250);
  assert.equal(animation.frameIndex, 1);
});

test('non-looping Animation stops on the last frame', async () => {
  const { Animation } = await import('../src/rendering/Animation.mjs');
  const animation = new Animation({ startFrame: 3, frameCount: 2, frameDurationMs: 80, loop: false });

  animation.update(500);
  assert.equal(animation.frameIndex, 4);
  assert.equal(animation.finished, true);
  animation.update(100);
  assert.equal(animation.frameIndex, 4);
});

test('Sprite draws the correct source rectangle with pixel smoothing disabled', async () => {
  const { Sprite } = await import('../src/rendering/Sprite.mjs');
  const image = { width: 128, height: 32 };
  const sprite = new Sprite({
    image,
    frameWidth: 32,
    frameHeight: 32,
    animations: { idle: { startFrame: 0, frameCount: 4, frameDurationMs: 100 } }
  });
  const calls = [];
  const ctx = {
    imageSmoothingEnabled: true,
    drawImage(...args) { calls.push(args); }
  };

  sprite.update(150);
  sprite.draw(ctx, 80, 90, { scale: 3, anchorX: 0.5, anchorY: 1 });

  assert.equal(ctx.imageSmoothingEnabled, false);
  assert.deepEqual(calls[0], [image, 32, 0, 32, 32, 32, -6, 96, 96]);
});

test('Sprite rejects animation ranges outside the sprite sheet', async () => {
  const { Sprite } = await import('../src/rendering/Sprite.mjs');
  assert.throws(() => new Sprite({
    image: { width: 64, height: 32 },
    frameWidth: 32,
    frameHeight: 32,
    animations: { broken: { startFrame: 1, frameCount: 3 } }
  }), /выходит за границы/);
});
