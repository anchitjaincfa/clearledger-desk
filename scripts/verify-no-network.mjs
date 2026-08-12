import { readdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'

const roots = ['src', 'public', 'index.html']
const forbidden = /fetch\(|XMLHttpRequest|axios|navigator\.sendBeacon|https?:\/\//
const files = []

async function visit(path) {
  const info = await stat(path)
  if (info.isDirectory()) {
    for (const name of await readdir(path)) await visit(join(path, name))
  } else files.push(path)
}

for (const root of roots) await visit(root)
for (const file of files) {
  const source = await readFile(file, 'utf8')
  if (forbidden.test(source)) throw new Error(`Network primitive found in ${file}`)
}
console.log(`No network primitives found in ${files.length} checked files.`)
