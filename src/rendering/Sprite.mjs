import { Animation } from './Animation.mjs';

/**
 * Универсальный рендерер одного спрайт-листа.
 * Координаты x/y задают точку привязки спрайта; по умолчанию это центр низа.
 */
export class Sprite {
  constructor({
    image,
    frameWidth,
    frameHeight,
    animations = { idle: { startFrame: 0, frameCount: 1 } },
    defaultAnimation = 'idle',
    scale = 1
  } = {}) {
    if (!image) throw new TypeError('[Sprite] Не передано изображение');
    if (!Number.isInteger(frameWidth) || frameWidth < 1 ||
        !Number.isInteger(frameHeight) || frameHeight < 1) {
      throw new TypeError('[Sprite] Размеры кадра должны быть целыми числами > 0');
    }

    const imageWidth = image.naturalWidth || image.width;
    const imageHeight = image.naturalHeight || image.height;
    if (!imageWidth || !imageHeight) {
      throw new Error('[Sprite] Изображение ещё не загружено или имеет нулевой размер');
    }

    this.image = image;
    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
    this.scale = scale;
    this.columns = Math.floor(imageWidth / frameWidth);
    this.rows = Math.floor(imageHeight / frameHeight);
    this.frameCapacity = this.columns * this.rows;
    if (!this.columns || !this.rows) {
      throw new Error('[Sprite] Размер спрайт-листа меньше одного кадра');
    }

    this.animations = new Map();
    for (const [name, config] of Object.entries(animations)) {
      const animation = new Animation({ name, ...config });
      if (animation.startFrame + animation.frameCount > this.frameCapacity) {
        throw new RangeError(
          `[Sprite] Анимация "${name}" выходит за границы спрайт-листа (${this.frameCapacity} кадров)`
        );
      }
      this.animations.set(name, animation);
    }

    this.currentAnimation = null;
    this.currentAnimationName = '';
    this.play(defaultAnimation);
    console.debug('[DEBUG] Sprite initialized:', {
      frames: this.frameCapacity,
      frameSize: frameWidth + 'x' + frameHeight,
      animation: defaultAnimation
    });
  }

  /**
   * Асинхронно создаёт Sprite по URL изображения через общий AssetLoader.
   * Так Sprite принимает путь к PNG, а загрузка и кэш остаются в одном месте.
   */
  static async load({ loader, key, src, ...spriteOptions } = {}) {
    if (!loader || typeof loader.loadImage !== 'function') {
      throw new TypeError('[Sprite] Для загрузки по URL нужен AssetLoader');
    }
    const image = await loader.loadImage(key, src);
    return new Sprite({ ...spriteOptions, image });
  }

  play(name, { restart = true } = {}) {
    const animation = this.animations.get(name);
    if (!animation) {
      throw new Error(`[Sprite] Неизвестная анимация: ${name}`);
    }

    if (restart || this.currentAnimation !== animation) animation.reset();
    this.currentAnimation = animation;
    this.currentAnimationName = name;
    return this;
  }

  update(deltaTimeMs) {
    if (this.currentAnimation) this.currentAnimation.update(deltaTimeMs);
  }

  get frameIndex() {
    return this.currentAnimation ? this.currentAnimation.frameIndex : 0;
  }

  /**
   * Рисует текущий кадр. Масштаб рекомендуется задавать целым числом.
   * options можно переиспользовать между кадрами, чтобы не создавать объекты в loop.
   */
  draw(ctx, x, y, options = {}) {
    if (!ctx || typeof ctx.drawImage !== 'function') {
      throw new TypeError('[Sprite] Для draw нужен CanvasRenderingContext2D');
    }

    const scale = options.scale ?? this.scale;
    const width = Math.round(options.width ?? this.frameWidth * scale);
    const height = Math.round(options.height ?? this.frameHeight * scale);
    const anchorX = options.anchorX ?? 0.5;
    const anchorY = options.anchorY ?? 1;
    const dx = Math.round(x - width * anchorX);
    const dy = Math.round(y - height * anchorY);
    const frame = this.frameIndex;
    const sx = (frame % this.columns) * this.frameWidth;
    const sy = Math.floor(frame / this.columns) * this.frameHeight;

    // Сглаживание отключено для сохранения чётких пикселей.
    ctx.imageSmoothingEnabled = false;

    if (options.flipX) {
      ctx.save();
      ctx.translate(dx + width, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(
        this.image, sx, sy, this.frameWidth, this.frameHeight,
        0, 0, width, height
      );
      ctx.restore();
    } else {
      ctx.drawImage(
        this.image, sx, sy, this.frameWidth, this.frameHeight,
        dx, dy, width, height
      );
    }
    return true;
  }
}
