// Автоматический поиск фотографий в src/assets/photos.
// Достаточно положить файл с нужным именем (hero.jpg, lodge.webp, ...) — расширение любое.
// Если файла нет, вместо фото показывается красивая заглушка с подписью имени файла.

const files = import.meta.glob('./assets/photos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const map = {};
for (const [p, url] of Object.entries(files)) {
  const base = p.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase();
  if (!map[base]) map[base] = url;
}

export const getImage = (name) => map[String(name).toLowerCase()] || null;

// Галерея: все файлы gallery1, gallery2, ... gallery99 — сколько положишь, столько и покажется
const num = (s) => parseInt(s.replace(/\D/g, ''), 10) || 0;
export const galleryImages = Object.keys(map)
  .filter((k) => /^gallery\d*$/.test(k))
  .sort((a, b) => num(a) - num(b))
  .map((k) => ({ name: k, url: map[k] }));
