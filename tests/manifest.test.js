import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

async function manifest() {
  return JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8'))
}

test('manifest declares a compatible DSH bundle with both Client halves', async () => {
  const pkg = await manifest()
  assert.equal(pkg.name, '@local/chat-background')
  assert.equal(pkg.version, '1.0.0')
  assert.equal(pkg.private, true)
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.engines.dsh, '^0.3.0-rc.2')
  assert.equal(pkg.peerDependencies['@deepseek-ai/schemastery'], '~3.20.0')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.deepEqual(pkg.dsh.client.inject, [
    '@deepseek-ai/dsh-client-ui-conversation',
    '@deepseek-ai/dsh-client-ui-settings',
    '@deepseek-ai/dsh-client-ui-settings-general',
  ])
  assert.equal(pkg.exports['.'], './index.js')
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
})

test('patch inserts one uniquely named row referencing the package', async () => {
  const patch = await readFile(path.join(ROOT, 'cordis.patch.yml'), 'utf8')
  assert.match(patch, /^- insert:\s*$/m)
  assert.match(patch, /^ {4}- id: chat-background\s*$/m)
  assert.match(patch, /^ {6}name: '@local\/chat-background'\s*$/m)
  assert.equal((patch.match(/- id:/g) ?? []).length, 1)
})

test('every runtime file is published and present', async () => {
  const pkg = await manifest()
  assert.ok(pkg.files.includes('index.js'))
  assert.ok(pkg.files.includes('client.js'))
  assert.ok(pkg.files.includes('cordis.patch.yml'))
  assert.ok(pkg.files.includes('locale/*.json'))
  assert.ok(pkg.files.includes('icon.svg'))
  assert.ok(pkg.files.includes('README.md'))
  assert.ok(pkg.files.includes('LICENSE'))
  for (const entry of pkg.files) {
    if (entry.includes('*')) continue
    assert.ok(existsSync(path.join(ROOT, entry)), `missing files entry: ${entry}`)
  }
  for (const language of ['en', 'ru']) {
    assert.ok(existsSync(path.join(ROOT, 'locale', `${language}.json`)))
  }
})

test('metadata describes the delivered feature in English and Russian', async () => {
  const en = JSON.parse(await readFile(path.join(ROOT, 'locale', 'en.json'), 'utf8'))
  const ru = JSON.parse(await readFile(path.join(ROOT, 'locale', 'ru.json'), 'utf8'))
  assert.equal(en.meta.title, 'Chat background')
  assert.equal(ru.meta.title, 'Фон чатов')
  for (const locale of [en, ru]) {
    assert.equal(typeof locale.meta.description, 'string')
    assert.ok(locale.meta.description.length > 120)
    assert.equal(locale.meta.detail, undefined)
  }
  assert.match(en.meta.description, /Settings/)
  assert.match(en.meta.description, /PNG, JPEG, WebP, GIF, or AVIF/)
  assert.match(en.meta.description, /sidebar or header/)
  assert.match(ru.meta.description, /Настройки/)
  assert.match(ru.meta.description, /PNG, JPEG, WebP, GIF или AVIF/)
  assert.match(ru.meta.description, /боковую панель и шапку/)
  assert.match(en.meta.description, /profile/)
  assert.match(ru.meta.description, /профил/)
})

test('the icon is self-contained and fits Plugin Manager limits', async () => {
  const icon = await readFile(path.join(ROOT, 'icon.svg'))
  assert.ok(statSync(path.join(ROOT, 'icon.svg')).size < 256 * 1024)
  const svg = icon.toString('utf8')
  assert.match(svg, /<svg[^>]*\bwidth="36"/)
  assert.match(svg, /<svg[^>]*\bheight="36"/)
  assert.match(svg, /<svg[^>]*\bviewBox="0 0 36 36"/)
  assert.doesNotMatch(svg, /<(?:script|style|text|image|foreignObject)\b/i)
  assert.doesNotMatch(svg, /\bon\w+\s*=/i)
  assert.doesNotMatch(svg, /\bhref\s*=/i)
  assert.match(svg, /<clipPath id="cb-inset">/)
  assert.match(svg, /clip-path="url\(#cb-inset\)"/)
})
