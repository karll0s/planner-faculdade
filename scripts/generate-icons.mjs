// Gera os PNGs de ícone a partir de public/favicon.svg.
//
// Os PNGs não ficam no repositório: são gerados no CI (workflow do
// Android) porque o push de arquivos binários não é viável por aqui.
// Requer o pacote `sharp` instalado (no CI: npm install --no-save sharp).
//
// Saídas:
// - resources/icon.png (1024×1024): fonte para o @capacitor/assets
//   gerar os mipmaps/adaptive icons do Android.
// - public/icon-192.png e public/icon-512.png: ícones do manifest PWA
//   (o manifest ainda aponta para o SVG; quando o workflow de deploy
//   rodar este script antes do build, dá para trocar as referências).
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.join(root, 'public', 'favicon.svg')
const background = '#151515'

async function render(size, destination) {
  await mkdir(path.dirname(destination), { recursive: true })
  await sharp(source, { density: 512 })
    .resize(size, size, { fit: 'contain', background })
    .flatten({ background })
    .png()
    .toFile(destination)
  console.log(`ícone gerado: ${path.relative(root, destination)} (${size}×${size})`)
}

await render(1024, path.join(root, 'resources', 'icon.png'))
await render(192, path.join(root, 'public', 'icon-192.png'))
await render(512, path.join(root, 'public', 'icon-512.png'))
