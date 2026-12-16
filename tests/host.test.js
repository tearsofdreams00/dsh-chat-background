import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const installDir = process.env.DSH_INSTALL_DIR
const schemaFile = installDir === undefined
  ? undefined
  : path.resolve(installDir, '..', 'schemastery', 'lib', 'index.mjs')
if (schemaFile !== undefined && existsSync(schemaFile)) {
  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === '@deepseek-ai/schemastery') {
        return { url: pathToFileURL(schemaFile).href, shortCircuit: true }
      }
      return nextResolve(specifier, context)
    },
  })
}

let host
try {
  host = await import('../index.js')
} catch (error) {
  host = undefined
  test.skip(`Host schema import needs the DSH installation (${error.message})`, () => {})
}

if (host !== undefined) {
  test('Host exports a pathless apply and a live, validated Config', () => {
    assert.equal(typeof host.apply, 'function')
    assert.equal(host.MAX_IMAGE_CHARS, 1_600_000)
    const defaults = host.Config({})
    assert.equal(defaults.enabled.get(), false)
    assert.equal(defaults.image.get(), '')
    assert.equal(defaults.fit.get(), 'cover')
    assert.equal(defaults.opacity.get(), 0.85)
    assert.equal(defaults.dim.get(), 0.35)
    assert.equal(defaults.blur.get(), 0)

    const custom = host.Config({
      enabled: true,
      image: 'https://example.com/a.jpg',
      fit: 'contain',
      opacity: 0.5,
      dim: 0.2,
      blur: 4,
    })
    assert.equal(custom.enabled.get(), true)
    assert.equal(custom.image.get(), 'https://example.com/a.jpg')
    assert.equal(custom.fit.get(), 'contain')
    assert.equal(custom.opacity.get(), 0.5)
    assert.equal(custom.dim.get(), 0.2)
    assert.equal(custom.blur.get(), 4)

    assert.throws(() => host.Config({ opacity: 2 }), /expected number <= 1/)
    assert.throws(() => host.Config({ dim: 1 }), /expected number <= 0.9/)
    assert.throws(() => host.Config({ blur: -1 }), /expected number >= 0/)
    assert.throws(() => host.Config({ fit: 'stretch' }), /expected/)
    assert.throws(() => host.Config({ image: 'x'.repeat(host.MAX_IMAGE_CHARS + 1) }), /expected string/)
  })

  test('Host opts out of the generated settings form through the optional settings service', () => {
    let configured
    const fiber = Symbol('fiber')
    let injected
    host.apply({
      fiber,
      inject(services, callback) {
        injected = services
        callback({
          effect(fn) {
            return fn()
          },
          settings: {
            configure(presentation, owner) {
              configured = { presentation, owner }
              return () => {}
            },
          },
        })
      },
    })
    assert.deepEqual(injected, ['settings'])
    assert.deepEqual(configured.presentation, { auto: false })
    assert.equal(configured.owner, fiber)
  })

  test('Host registers the optional settings opt-out without requiring the service', () => {
    let called = false
    assert.doesNotThrow(() => {
      host.apply({
        fiber: Symbol('fiber'),
        inject(_services, _callback) {
          called = true
        },
      })
    })
    assert.equal(called, true)
  })
}
