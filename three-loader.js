// Загрузчик Three.js: сначала локальный файл, при его отсутствии — CDN-резервы.
// Нужен, чтобы игра работала и на GitHub Pages (где libs/ может не быть), и локально.
const THREE_SOURCES = [
    './three.module.js',
    'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
    'https://unpkg.com/three@0.160.0/build/three.module.js',
];

let namespace = null;
let lastError = null;
for (const source of THREE_SOURCES) {
    try {
        namespace = await import(source);
        break;
    } catch (err) {
        lastError = err;
    }
}
if (!namespace) throw lastError || new Error('Не удалось загрузить Three.js');

export const THREE = namespace;
