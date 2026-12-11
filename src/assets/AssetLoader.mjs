/**
 * Кэшированный загрузчик изображений.
 * Одно и то же имя ассета всегда возвращает один Promise и один Image.
 */
export class AssetLoader {
  constructor({ ImageClass = globalThis.Image } = {}) {
    this.ImageClass = ImageClass;
    this.cache = new Map();
  }

  loadImage(key, src) {
    if (!key || !src) return Promise.reject(new TypeError('[AssetLoader] Нужны key и src'));
    const cached = this.cache.get(key);
    if (cached) return cached.promise;

    if (typeof this.ImageClass !== 'function') {
      return Promise.reject(new Error('[AssetLoader] Image недоступен в этой среде'));
    }

    const image = new this.ImageClass();
    const entry = { image, promise: null };
    entry.promise = new Promise((resolve, reject) => {
      image.onload = () => {
        console.debug('[DEBUG] Asset loaded:', key, image.naturalWidth + 'x' + image.naturalHeight);
        resolve(image);
      };
      image.onerror = (event) => {
        this.cache.delete(key);
        const error = new Error(`[AssetLoader] Не удалось загрузить "${key}" из ${src}`);
        console.error('[DEBUG] Asset load failed:', key, src, event || '');
        reject(error);
      };
      image.src = src;
    });

    this.cache.set(key, entry);
    return entry.promise;
  }

  async loadManifest(manifest) {
    const pairs = await Promise.all(
      Object.entries(manifest).map(async ([key, config]) => [
        key,
        await this.loadImage(key, config.src)
      ])
    );
    return Object.fromEntries(pairs);
  }

  get(key) {
    return this.cache.get(key)?.image ?? null;
  }

  clear() {
    this.cache.clear();
    console.debug('[DEBUG] Asset cache cleared');
  }
}
