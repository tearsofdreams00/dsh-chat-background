/**
 * Host half of the chat-background plugin.
 *
 * Declares the durable, live-editable settings and marks the entry as having a
 * custom settings page, so Plugin Manager does not generate a second form for
 * the raw configuration fields. The Client half owns all rendering.
 */

import Schema from '@deepseek-ai/schemastery'

/**
 * Largest image string the Client may save. This covers a compressed upload or
 * a long remote URL; the Client keeps uploads well below this bound.
 */
export const MAX_IMAGE_CHARS = 1_600_000

/** Live settings edited on the Chat background settings page. */
export const Config = Schema.object({
  enabled: Schema.boolean().default(false).description('Show the selected image behind chats.').volatile(),
  image: Schema.string().max(MAX_IMAGE_CHARS).default('').description('An uploaded data URL or an http(s) image link.').volatile(),
  fit: Schema.union(['cover', 'contain']).default('cover').description('Cover the chat area or fit the whole image inside it.').volatile(),
  opacity: Schema.number().min(0.05).max(1).default(0.85).description('Image opacity, from 0.05 to 1.').volatile(),
  dim: Schema.number().min(0).max(0.9).default(0.35).description('Theme-colored overlay above the image, from 0 to 0.9.').volatile(),
  blur: Schema.number().min(0).max(24).default(0).description('Image blur in pixels, from 0 to 24.').volatile(),
})

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host plugin context.
 */
export function apply(ctx) {
  // The Client registers its own `settings.section` page under this entry id.
  ctx.inject(['settings'], (scope) => {
    scope.effect(() => scope.settings.configure({ auto: false }, ctx.fiber))
  })
}
