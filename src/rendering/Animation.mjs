/**
 * Небольшой независимый таймер кадров для спрайтовой анимации.
 * deltaTimeMs передаётся из игрового цикла, поэтому скорость не зависит от FPS.
 */
export class Animation {
  constructor({
    name = 'idle',
    startFrame = 0,
    frameCount = 1,
    frameDurationMs = 100,
    loop = true
  } = {}) {
    if (!Number.isInteger(startFrame) || startFrame < 0) {
      throw new TypeError('[Animation] startFrame должен быть целым числом >= 0');
    }
    if (!Number.isInteger(frameCount) || frameCount < 1) {
      throw new TypeError('[Animation] frameCount должен быть целым числом >= 1');
    }
    if (!Number.isFinite(frameDurationMs) || frameDurationMs <= 0) {
      throw new TypeError('[Animation] frameDurationMs должен быть больше нуля');
    }

    this.name = name;
    this.startFrame = startFrame;
    this.frameCount = frameCount;
    this.frameDurationMs = frameDurationMs;
    this.loop = Boolean(loop);
    this.elapsedMs = 0;
    this.finished = false;
  }

  /** Продвигает анимацию на прошедшее время в миллисекундах. */
  update(deltaTimeMs) {
    if (this.finished || this.frameCount === 1) return;

    const delta = Number.isFinite(deltaTimeMs) ? Math.max(0, deltaTimeMs) : 0;
    if (delta === 0) return;

    const duration = this.frameCount * this.frameDurationMs;
    this.elapsedMs += delta;

    if (this.loop) {
      this.elapsedMs %= duration;
    } else if (this.elapsedMs >= duration) {
      this.elapsedMs = duration;
      this.finished = true;
    }
  }

  /** Индекс кадра в полном спрайт-листе, а не только внутри клипа. */
  get frameIndex() {
    const localFrame = Math.min(
      this.frameCount - 1,
      Math.floor(this.elapsedMs / this.frameDurationMs)
    );
    return this.startFrame + localFrame;
  }

  reset() {
    this.elapsedMs = 0;
    this.finished = false;
  }
}
