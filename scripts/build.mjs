import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'

// Ship the same self-contained document on Pages and when opened from disk.
const result = await build({base:'./', build:{write:false, modulePreload:false}})
const files = result.output
const entry = files.find(file => file.isEntry)
const css = files.find(file => file.fileName.endsWith('.css'))
const page = files.find(file => file.fileName === 'index.html')
assert(entry && css && page && files.length === 3, 'Unexpected bundle layout. Check for external assets.')
assert(!entry.imports.length && !entry.dynamicImports.length, 'External module in presentation')

const notices = [await readFile('ATTRIBUTION.txt','utf8')]
for (const dep of ['react','react-dom','scheduler','lucide-react','d3-contour','d3-array','internmap']) {
  notices.push(dep + '\n' + await readFile('node_modules/' + dep + '/LICENSE','utf8'))
}
const html = page.source
  .replace(/<script [^>]*src="[^"]+"[^>]*><\/script>/, () => '<script type="module">' + entry.code.replace(/<\/script/gi,'<\\/script') + '</script>')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css.source + '</style>')
  .replace('</body>', () => '<!--\n' + notices.join('\n\n').replaceAll('--','- -') + '\n-->\n</body>')

assert(html.includes('<style>') && html.includes('<script type="module">'), 'Missing inline code')
assert(html.includes('data:image/jpeg;base64,'), 'Missing timeline')
assert(!/databricksapps[.]com|[.]spot[.]t1a[.]dev|#(?:chat|document|well)\/|[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}/i.test(html), 'Private workspace reference')
assert(!/<script [^>]*src=|<link [^>]*href="(?!data:)/i.test(html), 'External dependency')
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html',html)
console.log('Standalone HTML ready in dist/index.html')
