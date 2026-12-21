import { execFile } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)

// O gerador de verdade trabalha em uma cópia isolada, sem a chave ou os dados da família.
export async function createParty(t) {
  const root = new URL('../.private/', import.meta.url)
  await mkdir(root, { recursive: true, mode: 0o700 })
  const dir = await mkdtemp(new URL('teste-', root))
  t.after(() => rm(dir, { recursive: true, force: true }))
  for (const subdir of ['scripts', 'docs', '.private']) await mkdir(join(dir, subdir))
  const script = join(dir, 'scripts/selar.mjs')
  const index = join(dir, 'docs/index.html')
  const link = join(dir, '.private/link.txt')
  await copyFile(new URL('../scripts/selar.mjs', import.meta.url), script)
  await copyFile(new URL('../docs/dados.js', import.meta.url), join(dir, 'docs/dados.js'))
  const page = await readFile(new URL('../docs/index.html', import.meta.url), 'utf8')
  await writeFile(index, page.replace(/data-lacre="[^"]*"/, 'data-lacre=""'))

  async function seal(event) {
    await writeFile(join(dir, '.private/festa.json'), JSON.stringify(event))
    await run(process.execPath, [script])
    const readURL = async name => new URL((await readFile(join(dir, '.private', name + '.txt'), 'utf8')).trim())
    return {
      source: await readFile(index, 'utf8'),
      url: await readURL('link'),
      guest: await readURL('convite'),
      direct: await readURL('convite-direto')
    }
  }
  return { index, link, seal }
}
