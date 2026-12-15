import { getImage } from '../images.js';

// Фото по имени файла из src/assets/photos. Нет файла — заглушка с подсказкой, какой файл положить.
export default function Photo({ name, alt = '', className = '', eager = false }) {
  const url = getImage(name);
  if (url) {
    return (
      <img
        className={`photo ${className}`}
        src={url}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    );
  }
  return (
    <div className={`photo photo--placeholder ${className}`} role="img" aria-label={alt}>
      <span className="photo__icon">✦</span>
      <span className="photo__label">{name}.jpg</span>
    </div>
  );
}
