import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

async function loadClient() {
  const code = await readFile(path.join(ROOT, 'client.js'), 'utf8')
  let definition
  const context = vm.createContext({
    window: {
      __ModuleLoader__: {
        load(value) {
          definition = value
        },
      },
    },
    URL,
  })
  vm.runInContext(code, context, { filename: 'client.js' })
  return { code, definition }
}

function createReactForFrame() {
  const Fragment = Symbol('Fragment')
  return {
    Fragment,
    createElement(type, props, ...children) {
      return { type, props: props ?? {}, children }
    },
    useSyncExternalStore(_subscribe, getSnapshot) {
      return getSnapshot()
    },
    useMemo(factory) {
      return factory()
    },
  }
}

function createHarness(ReactImpl, snapshot) {
  const state = {
    formId: null,
    localeNamespace: null,
    dictionaries: null,
    slots: [],
    subscribeCalls: 0,
  }
  const form = {
    snapshot,
    subscribe() {
      state.subscribeCalls += 1
      return () => {}
    },
    getSnapshot() {
      return this.snapshot
    },
    async mutate() {
      return true
    },
  }
  const ctx = {
    effect(fn) {
      const dispose = fn()
      return typeof dispose === 'function' ? dispose : () => {}
    },
    locale: {
      register(namespace, dictionaries) {
        state.localeNamespace = namespace
        state.dictionaries = dictionaries
        return () => {}
      },
      bind() {
        return key => key
      },
    },
    slots: {
      inject(_name, callback) {
        const dispose = callback()
        return typeof dispose === 'function' ? dispose : () => {}
      },
      register(options, component) {
        state.slots.push({ options, component })
        return () => {}
      },
    },
    configForms: {
      get(id) {
        state.formId = id
        return form
      },
    },
  }
  const { definition } = currentDefinition
  const plugin = definition.factory(name => {
    if (name === 'react') return ReactImpl
    throw new Error(`unexpected require: ${name}`)
  })
  plugin.apply(ctx)
  return { state, form }
}

let currentDefinition

test('Client registers the settings page, its icon, and the background frame', async () => {
  const { code, definition } = await loadClient()
  assert.equal(definition.id, '@local/chat-background')
  assert.doesNotMatch(code, /@deepseek-ai\/dsh-client-ui-/)
  currentDefinition = { definition }
  const ReactImpl = createReactForFrame()
  const { state } = createHarness(ReactImpl, {
    status: 'loading', value: undefined, writable: false,
  })

  assert.equal(state.formId, 'chat-background')
  assert.equal(state.localeNamespace, 'chatBackground')
  const byName = name => state.slots.filter(entry => entry.options.name === name)
  assert.equal(state.slots.length, 3)

  const section = byName('settings.section')
  assert.equal(section.length, 1)
  assert.equal(section[0].options.id, 'chat-background')
  assert.equal(section[0].options.order, 30)
  assert.equal(section[0].options.locale, 'chatBackground')
  assert.equal(section[0].options.label(), 'section.title')
  assert.equal(typeof section[0].component, 'function')

  const icon = byName('settings.section.icon')
  assert.equal(icon.length, 1)
  assert.equal(icon[0].options.id, 'chat-background')
  assert.equal(typeof icon[0].component, 'function')

  const frame = byName('conversation.hero.frame')
  assert.equal(frame.length, 1)
  assert.equal(frame[0].options.id, 'chat-background')
  assert.equal(frame[0].options.order, 1000)
  assert.equal(typeof frame[0].component, 'function')
})

test('Client locale dictionaries cover every visible UI string', async () => {
  const { code, definition } = await loadClient()
  currentDefinition = { definition }
  const { state } = createHarness(createReactForFrame(), {
    status: 'loading', value: undefined, writable: false,
  })
  const en = state.dictionaries.en
  const ru = state.dictionaries.ru
  assert.ok(en)
  assert.ok(ru)
  assert.deepEqual(Object.keys(en).sort(), Object.keys(ru).sort())

  const dictionariesStart = code.indexOf('const DICTIONARIES = {')
  const frameCssStart = code.indexOf('const FRAME_CSS =')
  assert.ok(dictionariesStart >= 0 && frameCssStart > dictionariesStart)
  const runtimeCode = code.slice(0, dictionariesStart) + code.slice(frameCssStart)
  for (const key of Object.keys(en)) {
    assert.ok(runtimeCode.includes(`'${key}'`), `locale key is never used: ${key}`)
    assert.equal(typeof en[key], 'string', `missing en string: ${key}`)
    assert.equal(typeof ru[key], 'string', `missing ru string: ${key}`)
    assert.ok(en[key].length > 0, `empty en string: ${key}`)
    assert.ok(ru[key].length > 0, `empty ru string: ${key}`)
  }
})

test('settings and frame styles use only theme tokens, never literal colors', async () => {
  const { code } = await loadClient()
  const css = [...code.matchAll(/const (?:FRAME|SETTINGS)_CSS = `([\s\S]*?)`/g)].map(match => match[1]).join('\n')
  assert.ok(css.length > 0)
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i)
  assert.doesNotMatch(css, /\b(?:rgb|rgba|hsl|hsla)\s*\(/i)
  for (const match of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.match(match[1], /^--(?:dsw|dsh)-/, `unexpected CSS variable: ${match[1]}`)
  }
  assert.match(css, /\.dshcb-frame/)
  assert.match(css, /\.dshcb-preview/)

  const frameCss = code.match(/const FRAME_CSS = `([\s\S]*?)`/)[1]
  assert.doesNotMatch(frameCss, /\bisolation\s*:/, 'the frame must not isolate the chat content')
  assert.doesNotMatch(frameCss, /\bz-index\s*:/, 'the frame must not compete with conversation stacking')
  assert.match(frameCss, /display:\s*grid/)
})

test('client keeps the reviewed safeguards for file validation, source changes, and feedback', async () => {
  const { code } = await loadClient()
  // Small uploads are still decoded before they may replace a working image.
  assert.match(code, /await loadImageElement\(small\)/)
  // Replacing an existing image or link must not flip the Show background switch.
  assert.match(code, /if \(!hasImage\) ops\.push\(\{ op: 'set', path: \['enabled'\], value: true \}\)/)
  // The latest per-field intent, not the stale persisted value, decides duplicate writes.
  assert.match(code, /if \(requestedRef\.current\[field\] === value\) return false/)
  // An external image change does not overwrite URL text the user is still editing.
  assert.match(code, /if \(urlDirtyRef\.current\) return/)
  // Errors stay visible at the top and destructive removal asks for confirmation.
  assert.match(code, /dshcb-errorBanner/)
  assert.match(code, /dshcb-confirm/)
})

test('frame is inert without an enabled, valid image and draws a theme-scrimmed layer otherwise', async () => {
  const { definition } = await loadClient()
  currentDefinition = { definition }
  const ReactImpl = createReactForFrame()
  const initial = {
    status: 'loading', value: undefined, writable: false,
  }
  const { state, form } = createHarness(ReactImpl, initial)
  const Frame = state.slots.find(entry => entry.options.name === 'conversation.hero.frame').component

  function render(value, status = 'ready') {
    form.snapshot = { status, value, writable: true }
    return Frame({ children: 'CHILD' })
  }
  function wrapper(tree) {
    // Fragment children: [style, wrapper]
    assert.equal(tree.children.length, 2)
    const style = tree.children[0]
    assert.equal(style.type, 'style')
    const node = tree.children[1]
    assert.equal(node.props.className, 'dshcb-frame')
    return node
  }

  const loading = wrapper(render(undefined, 'loading'))
  assert.equal(loading.props['data-active'], 'false')
  assert.equal(loading.children[0], null)
  assert.equal(loading.children[1].children[0], 'CHILD')

  const disabled = wrapper(render({
    enabled: false, image: 'data:image/webp;base64,AAAA', fit: 'cover', opacity: 0.7, dim: 0.2, blur: 0,
  }))
  assert.equal(disabled.props['data-active'], 'false')
  assert.equal(disabled.children[0], null)

  const unsafe = wrapper(render({
    enabled: true, image: 'javascript:alert(1)', fit: 'cover', opacity: 0.7, dim: 0.2, blur: 0,
  }))
  assert.equal(unsafe.props['data-active'], 'false')

  const active = wrapper(render({
    enabled: true, image: 'https://example.com/a.jpg?x=1', fit: 'cover', opacity: 0.7, dim: 0.2, blur: 0,
  }))
  assert.equal(active.props['data-active'], 'true')
  const backdrop = active.children[0]
  assert.equal(backdrop.props.className, 'dshcb-backdrop')
  assert.equal(backdrop.props['aria-hidden'], true)
  const image = backdrop.children[0]
  assert.equal(image.props.className, 'dshcb-image')
  assert.equal(image.props.style.backgroundImage, 'url("https://example.com/a.jpg?x=1")')
  assert.equal(image.props.style.backgroundSize, 'cover')
  assert.equal(image.props.style.opacity, 0.7)
  assert.equal(image.props.style.filter, 'none')
  assert.equal(backdrop.children[1].props.style.opacity, 0.2)
  const content = active.children[1]
  assert.equal(content.props.className, 'dshcb-content')
  assert.equal(content.children[0], 'CHILD')

  const containBlur = wrapper(render({
    enabled: true, image: 'https://example.com/a.jpg', fit: 'contain', opacity: 1, dim: 0, blur: 6,
  }))
  const imageStyle = containBlur.children[0].children[0].props.style
  assert.equal(imageStyle.backgroundSize, 'contain')
  assert.equal(imageStyle.filter, 'blur(6px)')
  assert.equal(imageStyle.top, undefined)

  const coverBlur = wrapper(render({
    enabled: true, image: 'https://example.com/a.jpg', fit: 'cover', opacity: 1, dim: 0, blur: 6,
  }))
  const coverStyle = coverBlur.children[0].children[0].props.style
  assert.equal(coverStyle.top, '-12px')
  assert.equal(coverStyle.left, '-12px')

  const uploaded = wrapper(render({
    enabled: true, image: 'data:image/webp;base64,AAAA', fit: 'cover', opacity: 0.85, dim: 0.35, blur: 0,
  }))
  assert.equal(uploaded.props['data-active'], 'true')
  assert.match(uploaded.children[0].children[0].props.style.backgroundImage, /^url\("data:image\/webp;base64,AAAA"\)$/)
})
