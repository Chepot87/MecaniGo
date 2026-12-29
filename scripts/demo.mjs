import fs from 'node:fs'
import path from 'node:path'

const read = (file) => fs.readFileSync(file, 'utf8')
const version = JSON.parse(read('package.json')).version
const dest = process.argv[2] || 'dist'
const notices = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  'tailwindcss',
  'leaflet',
  'maplibre-gl',
  'vite',
]
  .map((pkg) => {
    const dir = path.join('node_modules', pkg)
    const license = fs.readdirSync(dir).find((item) => /^license(\.(md|txt))?$/i.test(item))
    return pkg + '\n' + read(path.join(dir, license)).split('## Licenses of bundled dependencies')[0]
  })
  .join('\n\n')
const escapeEnd = (text) => text.replace(/<\/script/gi, '<\\/script')
const html = read('dist/index.html')
  .replace(
    /<script type="module" crossorigin src="\.\/(.*?)"><\/script>/,
    (_, src) => '<script type="module">\n' + escapeEnd(read('dist/' + src)) + '\n</script>',
  )
  .replace(
    /<link rel="stylesheet" crossorigin href="\.\/(.*?)">/,
    (_, href) => '<style>' + read('dist/' + href) + '</style>',
  )
  .replace(
    '</body>',
    () => '<script type="text/plain" id="licenses">' + escapeEnd(notices) + '</script>\n  </body>',
  )
if (html.includes('./assets/') || !html.includes('<style>')) throw Error('Check generated assets')
fs.writeFileSync(path.join(dest, 'Norvak-Auto-v' + version + '.html'), html)
