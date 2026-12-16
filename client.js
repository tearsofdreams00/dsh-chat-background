window.__ModuleLoader__.load({
  id: '@local/chat-background',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'chatBackground'
    const SOURCE = '@local/chat-background'
    const ENTRY_ID = 'chat-background'

    const DEFAULTS = Object.freeze({
      enabled: false,
      image: '',
      fit: 'cover',
      opacity: 0.85,
      dim: 0.35,
      blur: 0,
    })
    const LIMITS = Object.freeze({
      maxFileBytes: 20 * 1024 * 1024,
      smallFileBytes: 600 * 1024,
      maxImageSide: 1920,
      maxDataUrlChars: 1_400_000,
      urlProbeMs: 12_000,
      urlMaxLength: 8_192,
    })
    const ACCEPTED_MIME_RE = /^image\/(?:png|jpe?g|webp|gif|avif)$/i
    const ACCEPTED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif'])
    const DATA_IMAGE_RE = /^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/]+={0,2}$/i
    const ACCEPTED_FILE_TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/avif'
    const RANGE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'])
    const COMMIT_KEYS = new Set(['Enter', ' '])
    const STATUS_KEYS = Object.freeze({
      saving: 'status.saving',
      saved: 'status.saved',
      checking: 'status.checking',
      uploading: 'source.processing',
    })

    const DICTIONARIES = {
      en: {
        'section.title': 'Chat background',
        'section.description': 'Set an image behind the conversation. The sidebar and header stay unchanged.',
        'loading': 'Loading background settings\u2026',
        'unavailable': 'Background settings are unavailable in this composition.',
        'readOnly': 'This profile is read-only, so background settings cannot be changed.',
        'enable.label': 'Show background',
        'enable.hint': 'Turn off to hide the image without removing it.',
        'enable.disabledHint': 'Choose an image first.',
        'source.title': 'Image',
        'source.uploaded': 'Uploaded image',
        'source.none': 'No background image',
        'source.noneHint': 'Choose a file or paste an image link below.',
        'source.choose': 'Choose image',
        'source.replace': 'Replace image',
        'source.remove': 'Remove image',
        'source.removeConfirmTitle': 'Remove this image?',
        'source.removeConfirm': 'Remove',
        'source.cancel': 'Cancel',
        'source.processing': 'Processing image\u2026',
        'source.formats': 'PNG, JPEG, WebP, GIF, or AVIF up to 20 MB. Files over 600 KB are re-encoded; images over 1920 px are scaled down.',
        'source.urlLabel': 'Image link',
        'source.urlPlaceholder': 'https://example.com/wallpaper.jpg',
        'source.urlApply': 'Apply link',
        'source.urlHint': 'The image is loaded from this address each time. Use an http:// or https:// link.',
        'fit.title': 'Fill mode',
        'fit.cover': 'Fill',
        'fit.contain': 'Fit',
        'fit.hint': 'Fill crops the edges to cover the chat; Fit shows the whole image.',
        'tuning.title': 'Appearance',
        'tuning.opacity': 'Image opacity',
        'tuning.dim': 'Dimming',
        'tuning.blur': 'Blur',
        'tuning.px': '{value} px',
        'tuning.percent': '{value}%',
        'preview.label': 'Background preview',
        'preview.assistant': 'Messages stay readable over the background.',
        'preview.user': 'This is how the chat will look.',
        'preview.off': 'Background off',
        'status.saving': 'Saving\u2026',
        'status.saved': 'Saved',
        'status.checking': 'Checking link\u2026',
        'error.save': 'Could not save the background settings. Check that the plugin is enabled.',
        'error.fileType': 'Choose a PNG, JPEG, WebP, GIF, or AVIF image.',
        'error.fileSize': 'The image is larger than 20 MB.',
        'error.fileRead': 'Could not read this image.',
        'error.fileEncode': 'Could not prepare this image. Try a different file.',
        'error.url': 'Enter a valid http:// or https:// image link.',
        'error.urlLoad': 'Could not load an image from this link.',
        'error.imageTooBig': 'The image could not be made small enough. Try a smaller file.',
      },
      ru: {
        'section.title': 'Фон чатов',
        'section.description': 'Установите изображение за перепиской. Боковая панель и шапка останутся прежними.',
        'loading': 'Загрузка настроек фона\u2026',
        'unavailable': 'Настройки фона недоступны в этой сборке.',
        'readOnly': 'Профиль открыт только для чтения, поэтому фон нельзя изменить.',
        'enable.label': 'Показывать фон',
        'enable.hint': 'Выключите, чтобы скрыть изображение, не удаляя его.',
        'enable.disabledHint': 'Сначала выберите изображение.',
        'source.title': 'Изображение',
        'source.uploaded': 'Загруженное изображение',
        'source.none': 'Фон не выбран',
        'source.noneHint': 'Выберите файл или вставьте ссылку на изображение ниже.',
        'source.choose': 'Выбрать изображение',
        'source.replace': 'Заменить изображение',
        'source.remove': 'Удалить изображение',
        'source.removeConfirmTitle': 'Удалить это изображение?',
        'source.removeConfirm': 'Удалить',
        'source.cancel': 'Отмена',
        'source.processing': 'Обработка изображения\u2026',
        'source.formats': 'PNG, JPEG, WebP, GIF или AVIF до 20 МБ. Файлы больше 600 КБ перекодируются, а изображения больше 1920 px уменьшаются.',
        'source.urlLabel': 'Ссылка на изображение',
        'source.urlPlaceholder': 'https://example.com/wallpaper.jpg',
        'source.urlApply': 'Применить ссылку',
        'source.urlHint': 'Изображение загружается по этому адресу при каждом открытии. Укажите ссылку http:// или https://.',
        'fit.title': 'Заполнение',
        'fit.cover': 'Заполнить',
        'fit.contain': 'Вписать',
        'fit.hint': '«Заполнить» обрезает края, чтобы фон занимал весь чат; «Вписать» показывает изображение целиком.',
        'tuning.title': 'Вид фона',
        'tuning.opacity': 'Непрозрачность',
        'tuning.dim': 'Затемнение',
        'tuning.blur': 'Размытие',
        'tuning.px': '{value} px',
        'tuning.percent': '{value}%',
        'preview.label': 'Предпросмотр фона',
        'preview.assistant': 'Сообщения остаются читаемыми на фоне.',
        'preview.user': 'Так будет выглядеть чат.',
        'preview.off': 'Фон выключен',
        'status.saving': 'Сохранение\u2026',
        'status.saved': 'Сохранено',
        'status.checking': 'Проверка ссылки\u2026',
        'error.save': 'Не удалось сохранить настройки фона. Проверьте, что плагин включён.',
        'error.fileType': 'Выберите изображение PNG, JPEG, WebP, GIF или AVIF.',
        'error.fileSize': 'Изображение больше 20 МБ.',
        'error.fileRead': 'Не удалось прочитать изображение.',
        'error.fileEncode': 'Не удалось подготовить изображение. Попробуйте другой файл.',
        'error.url': 'Укажите корректную ссылку http:// или https:// на изображение.',
        'error.urlLoad': 'Не удалось загрузить изображение по этой ссылке.',
        'error.imageTooBig': 'Не удалось достаточно уменьшить изображение. Выберите файл поменьше.',
      },
    }

    const FRAME_CSS = `
.dshcb-frame {
  display: grid;
  flex: 1 1 0%;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  min-width: 0;
  min-height: 0;
}
.dshcb-frame[data-active="false"] { display: contents; }
.dshcb-content {
  position: relative;
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.dshcb-frame[data-active="false"] > .dshcb-content { display: contents; }
.dshcb-backdrop {
  position: relative;
  grid-area: 1 / 1;
  overflow: hidden;
  pointer-events: none;
  min-width: 0;
  min-height: 0;
}
.dshcb-image {
  position: absolute;
  inset: 0;
  background-position: center;
  background-repeat: no-repeat;
}
.dshcb-dim {
  position: absolute;
  inset: 0;
  background: var(--dsw-alias-bg-base);
  pointer-events: none;
}
`

    const SETTINGS_CSS = `
.dshcb-section {
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
  min-width: 0;
  padding: 8px 0;
  color: var(--dsw-alias-label-primary);
  container-type: inline-size;
}
.dshcb-title {
  margin: 0;
  font-size: 18px;
  line-height: 28px;
  font-weight: 500;
}
.dshcb-lead {
  margin: -10px 0 0;
  max-width: 640px;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dshcb-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 0 16px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
}
.dshcb-card > * { border-bottom: 0.5px solid var(--dsw-alias-border-l2); }
.dshcb-card > :last-child { border-bottom: none; }
.dshcb-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 0;
}
.dshcb-rowText {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.dshcb-rowTitle {
  font-size: 14px;
  line-height: 22px;
}
.dshcb-rowHint {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dshcb-switch {
  box-sizing: border-box;
  position: relative;
  flex: 0 0 auto;
  width: 36px;
  height: 20px;
  padding: 2px;
  border: 0;
  border-radius: 999px;
  background: var(--dsw-alias-border-l3);
  cursor: pointer;
}
.dshcb-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary); }
.dshcb-switch:disabled { cursor: not-allowed; opacity: 0.5; }
.dshcb-switchThumb {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--dsw-alias-switch-thumb);
  transition: transform 120ms ease;
}
.dshcb-switch[aria-checked="true"] .dshcb-switchThumb {
  background: var(--dsw-alias-label-primary-foreground);
  transform: translateX(16px);
}
.dshcb-field {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: 16px 0;
}
.dshcb-fieldHead {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
}
.dshcb-fieldTitle {
  flex: none;
  font-size: 14px;
  line-height: 22px;
}
.dshcb-source {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dshcb-preview {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  gap: 10px;
  width: 100%;
  box-sizing: border-box;
  aspect-ratio: 16 / 7;
  min-height: 160px;
  max-height: 300px;
  padding: 22px 28px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-base);
}
.dshcb-previewImage {
  position: absolute;
  inset: 0;
  z-index: 0;
  background-position: center;
  background-repeat: no-repeat;
}
.dshcb-previewDim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: var(--dsw-alias-bg-base);
  pointer-events: none;
}
.dshcb-previewMessages {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  min-width: 0;
}
.dshcb-previewAssistant {
  align-self: flex-start;
  max-width: 88%;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.dshcb-previewUser {
  align-self: flex-end;
  max-width: 82%;
  box-sizing: border-box;
  padding: 10px 16px;
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-specific-bubble);
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.dshcb-previewOff {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 3;
  padding: 2px 8px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dshcb-previewEmpty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  min-height: 160px;
  aspect-ratio: 16 / 7;
  max-height: 300px;
  padding: 20px;
  border: 0.5px dashed var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-module-platform);
  text-align: center;
}
.dshcb-emptyIcon {
  display: inline-flex;
  color: var(--dsw-alias-label-tertiary);
}
.dshcb-emptyTitle {
  font-size: 14px;
  line-height: 22px;
}
.dshcb-emptyHint {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dshcb-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.dshcb-button {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 12px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
}
.dshcb-button:disabled { cursor: not-allowed; opacity: 0.45; }
.dshcb-primary {
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
}
.dshcb-outline { box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsw-alias-border-l3); }
.dshcb-ghost { color: var(--dsw-alias-label-secondary); }
.dshcb-danger { color: var(--dsw-alias-state-error-primary); }
.dshcb-confirm {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.dshcb-confirmText {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
@media (hover: hover) {
  .dshcb-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
  .dshcb-outline:hover:not(:disabled),
  .dshcb-ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
  .dshcb-danger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover-danger); }
}
.dshcb-button:focus-visible,
.dshcb-switch:focus-visible,
.dshcb-segmentButton:focus-visible,
.dshcb-input:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.dshcb-input {
  box-sizing: border-box;
  flex: 1 1 240px;
  min-width: 0;
  height: 32px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
.dshcb-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dshcb-input:focus {
  border-color: var(--dsw-alias-state-business-primary);
}
.dshcb-input:disabled { cursor: not-allowed; opacity: 0.55; }
.dshcb-urlRow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.dshcb-segment {
  display: inline-flex;
  align-self: flex-start;
  max-width: 100%;
  gap: 2px;
  padding: 2px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
}
.dshcb-segmentButton {
  box-sizing: border-box;
  min-height: 28px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.dshcb-segmentButton[aria-pressed="true"] {
  background: var(--dsw-alias-appearance-selected-fill);
  color: var(--dsw-alias-label-primary);
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-appearance-selected-border);
}
.dshcb-segmentButton:disabled { cursor: not-allowed; opacity: 0.5; }
.dshcb-rangeList {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}
.dshcb-rangeRow {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.dshcb-rangeHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.dshcb-rangeLabel {
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dshcb-rangeValue {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}
.dshcb-range {
  width: 100%;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary);
  cursor: pointer;
}
.dshcb-range:disabled { cursor: not-allowed; opacity: 0.5; }
.dshcb-hint {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dshcb-notice {
  margin: 0;
  padding: 10px 12px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dshcb-state {
  margin: 0;
  padding: 20px 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-secondary);
}
.dshcb-foot {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 18px;
  padding: 0 0 14px;
}
.dshcb-status {
  margin: 0;
  min-height: 18px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dshcb-progress {
  position: relative;
  overflow: hidden;
  height: 2px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-skeleton);
}
.dshcb-progressBar {
  position: absolute;
  inset-block: 0;
  width: 35%;
  border-radius: 999px;
  background: var(--dsw-alias-brand-primary);
  animation: dshcb-progress 1.1s ease-in-out infinite;
}
@keyframes dshcb-progress {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(300%); }
}
@media (prefers-reduced-motion: reduce) {
  .dshcb-progressBar {
    width: 100%;
    opacity: 0.6;
    animation: none;
  }
}
.dshcb-errorBanner {
  position: sticky;
  top: 0;
  z-index: 1;
  margin: 0;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-state-error-primary);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-2);
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-state-error-primary);
}
.dshcb-fileInput { display: none; }
@container (max-width: 460px) {
  .dshcb-preview,
  .dshcb-previewEmpty {
    aspect-ratio: 4 / 3;
    padding: 16px;
  }
  .dshcb-previewOff { top: 8px; right: 8px; }
}
`

    function clampNumber(value, min, max, fallback) {
      const number = typeof value === 'number' ? value : Number(value)
      if (!Number.isFinite(number)) return fallback
      return Math.min(max, Math.max(min, number))
    }

    function clampField(field, value) {
      if (field === 'opacity') return clampNumber(value, 0.05, 1, DEFAULTS.opacity)
      if (field === 'dim') return clampNumber(value, 0, 0.9, DEFAULTS.dim)
      if (field === 'blur') return Math.round(clampNumber(value, 0, 24, DEFAULTS.blur))
      return value
    }

    function normalizeConfig(value) {
      const source = value !== null && typeof value === 'object' ? value : {}
      return {
        enabled: source.enabled === true,
        image: typeof source.image === 'string' ? source.image : '',
        fit: source.fit === 'contain' ? 'contain' : 'cover',
        opacity: clampField('opacity', source.opacity),
        dim: clampField('dim', source.dim),
        blur: clampField('blur', source.blur),
      }
    }

    function isDataImage(value) {
      return typeof value === 'string' && DATA_IMAGE_RE.test(value)
    }

    function parseHttpUrl(value) {
      if (typeof value !== 'string') return null
      const text = value.trim()
      if (text.length === 0 || text.length > LIMITS.urlMaxLength) return null
      if (/[\s"'<>]/.test(text)) return null
      try {
        const url = new URL(text)
        return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
      } catch {
        return null
      }
    }

    function escapeCssUrl(value) {
      return value
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"')
        .replace(/\r/g, '\\d ')
        .replace(/\n/g, '\\a ')
        .replace(/\f/g, '\\c ')
    }

    /** Validate an image field once and reuse its escaped CSS URL and URL() wrapper. */
    function readImageSource(value) {
      const trimmed = typeof value === 'string' ? value.trim() : ''
      if (trimmed.length === 0) return null
      if (isDataImage(trimmed)) {
        return { kind: 'data', source: trimmed, backgroundImage: `url("${escapeCssUrl(trimmed)}")` }
      }
      const url = parseHttpUrl(trimmed)
      if (url === null) return null
      return { kind: 'url', source: url, backgroundImage: `url("${escapeCssUrl(url)}")` }
    }

    function buildImageStyle(config, imageSource) {
      if (imageSource === null || imageSource === undefined) return undefined
      const bleed = config.blur > 0 && config.fit === 'cover' ? -Math.ceil(config.blur * 2) : 0
      return {
        backgroundImage: imageSource.backgroundImage,
        backgroundSize: config.fit === 'contain' ? 'contain' : 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        opacity: config.opacity,
        filter: config.blur > 0 ? `blur(${config.blur}px)` : 'none',
        ...(bleed === 0 ? {} : { top: `${bleed}px`, right: `${bleed}px`, bottom: `${bleed}px`, left: `${bleed}px` }),
      }
    }

    function imageError(key) {
      const error = new Error(key)
      error.code = key
      return error
    }

    function loadImageElement(src) {
      return new Promise((resolve, reject) => {
        const image = new Image()
        image.decoding = 'async'
        image.onload = () => { resolve(image) }
        image.onerror = () => { reject(imageError('error.fileRead')) }
        image.src = src
      })
    }

    function readFileAsDataUrl(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result)
          else reject(imageError('error.fileRead'))
        }
        reader.onerror = () => { reject(imageError('error.fileRead')) }
        reader.onabort = () => { reject(imageError('error.fileRead')) }
        reader.readAsDataURL(file)
      })
    }

    function encodeScaledImage(image) {
      const sourceWidth = image.naturalWidth
      const sourceHeight = image.naturalHeight
      if (!Number.isFinite(sourceWidth) || !Number.isFinite(sourceHeight) || sourceWidth <= 0 || sourceHeight <= 0) {
        throw imageError('error.fileRead')
      }
      const longest = Math.max(sourceWidth, sourceHeight)
      const baseRatio = Math.min(1, LIMITS.maxImageSide / longest)
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      if (context === null) throw imageError('error.fileEncode')
      for (const scale of [1, 0.8, 0.65, 0.5, 0.4]) {
        const width = Math.max(1, Math.round(sourceWidth * baseRatio * scale))
        const height = Math.max(1, Math.round(sourceHeight * baseRatio * scale))
        canvas.width = width
        canvas.height = height
        context.imageSmoothingEnabled = true
        context.imageSmoothingQuality = 'high'
        context.clearRect(0, 0, width, height)
        context.drawImage(image, 0, 0, width, height)
        for (const quality of [0.86, 0.74, 0.62]) {
          let data
          try {
            data = canvas.toDataURL('image/webp', quality)
            if (!data.startsWith('data:image/webp')) data = canvas.toDataURL('image/jpeg', quality)
          } catch {
            throw imageError('error.fileEncode')
          }
          if (isDataImage(data) && data.length <= LIMITS.maxDataUrlChars) return data
        }
      }
      throw imageError('error.imageTooBig')
    }

    async function prepareImageFile(file) {
      if (file.size <= LIMITS.smallFileBytes) {
        try {
          const small = await readFileAsDataUrl(file)
          if (small.length <= LIMITS.maxDataUrlChars && isDataImage(small)) {
            // Keep small files byte-for-byte (so small GIFs animate), but never
            // accept a truncated or undecodable image as the saved background.
            await loadImageElement(small)
            return small
          }
        } catch {
          // Fall through to canvas encoding, which reports the concrete failure below.
        }
      }
      const objectUrl = URL.createObjectURL(file)
      try {
        const image = await loadImageElement(objectUrl)
        return encodeScaledImage(image)
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    }

    function isAcceptedFile(file) {
      if (ACCEPTED_MIME_RE.test(file.type)) return true
      if (file.type !== '') return false
      const match = /\.([a-z0-9]+)$/i.exec(typeof file.name === 'string' ? file.name : '')
      return match !== null && ACCEPTED_EXTENSIONS.has(match[1].toLowerCase())
    }

    function probeImage(url) {
      return new Promise((resolve) => {
        const image = new Image()
        let settled = false
        const finish = (loaded) => {
          if (settled) return
          settled = true
          window.clearTimeout(timer)
          image.onload = null
          image.onerror = null
          resolve(loaded)
        }
        const timer = window.setTimeout(() => { finish(false) }, LIMITS.urlProbeMs)
        image.decoding = 'async'
        image.referrerPolicy = 'no-referrer'
        image.onload = () => { finish(true) }
        image.onerror = () => { finish(false) }
        image.src = url
      })
    }

    function SettingsIcon({ size = 18, active = false }) {
      const dimension = typeof size === 'number' && size > 0 ? size : 18
      return h('svg', {
        width: dimension,
        height: dimension,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        focusable: false,
        style: { display: 'block' },
      },
      h('path', {
        d: 'M4.5 5.8h15a2.2 2.2 0 0 1 2.2 2.2v7.2a2.2 2.2 0 0 1-2.2 2.2H11l-4.2 3v-3H4.5A2.2 2.2 0 0 1 2.3 15.2V8a2.2 2.2 0 0 1 2.2-2.2Z',
        stroke: 'currentColor',
        strokeWidth: active ? 2 : 1.7,
        strokeLinejoin: 'round',
        strokeLinecap: 'round',
      }),
      h('circle', { cx: 15.7, cy: 10.2, r: 1.3, fill: 'currentColor' }),
      h('path', {
        d: 'M5.3 15.7l3.4-4.2 2.6 3.1 1.5-1.7 3.2 3.2',
        stroke: 'currentColor',
        strokeWidth: active ? 1.8 : 1.5,
        strokeLinejoin: 'round',
        strokeLinecap: 'round',
      }))
    }

    function ImagePlaceholderIcon() {
      return h('svg', {
        width: 30,
        height: 30,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        focusable: false,
        style: { display: 'block' },
      },
      h('rect', { x: 3.5, y: 5, width: 17, height: 14, rx: 2.5, stroke: 'currentColor', strokeWidth: 1.6 }),
      h('circle', { cx: 16, cy: 9.4, r: 1.5, fill: 'currentColor' }),
      h('path', { d: 'M4.8 17.2l4-5 3.1 3.8 1.9-2.1 3.8 3.3', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function RangeControl({ id, label, value, display, min, max, step, disabled, onInput, onCommit }) {
      return h('div', { className: 'dshcb-rangeRow' },
        h('div', { className: 'dshcb-rangeHead' },
          h('label', { className: 'dshcb-rangeLabel', htmlFor: id }, label),
          h('output', { className: 'dshcb-rangeValue', htmlFor: id }, display)),
        h('input', {
          id,
          className: 'dshcb-range',
          type: 'range',
          min,
          max,
          step,
          value,
          disabled,
          'aria-valuetext': display,
          onChange: (event) => { onInput(Number(event.currentTarget.value)) },
          onPointerUp: (event) => { onCommit(Number(event.currentTarget.value)) },
          onKeyUp: (event) => {
            if (RANGE_KEYS.has(event.key)) onCommit(Number(event.currentTarget.value))
          },
          onBlur: (event) => { onCommit(Number(event.currentTarget.value)) },
          onKeyDown: (event) => {
            if (COMMIT_KEYS.has(event.key)) onCommit(Number(event.currentTarget.value))
          },
        }))
    }

    return {
      inject: ['slots', 'locale', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'chat-background: locale')
        const form = ctx.configForms.get(ENTRY_ID)
        const subscribe = (listener) => form.subscribe(listener)
        const getSnapshot = () => form.getSnapshot()
        const t = ctx.locale.bind(NS)

        function ChatBackgroundFrame({ children }) {
          const snapshot = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
          const config = normalizeConfig(snapshot.value)
          const imageSource = React.useMemo(() => readImageSource(config.image), [config.image])
          const active = snapshot.status === 'ready' && config.enabled && imageSource !== null
          return h(React.Fragment, null,
            h('style', { 'data-dsh-plugin': `${SOURCE}:frame` }, FRAME_CSS),
            h('div', {
              className: 'dshcb-frame',
              'data-active': active ? 'true' : 'false',
              'data-dsh-chat-background': SOURCE,
            },
            active
              ? h('div', { className: 'dshcb-backdrop', 'aria-hidden': true },
                h('div', { className: 'dshcb-image', style: buildImageStyle(config, imageSource) }),
                h('div', { className: 'dshcb-dim', style: { opacity: config.dim } }))
              : null,
            h('div', { className: 'dshcb-content' }, children)))
        }

        function ChatBackgroundSettings({ t: translate }) {
          const snapshot = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
          const persisted = normalizeConfig(snapshot.value)
          const persistedSource = React.useMemo(() => readImageSource(persisted.image), [persisted.image])
          const [pendingFields, setPendingFields] = React.useState({})
          const [urlDraft, setUrlDraft] = React.useState(
            () => (persistedSource?.kind === 'url' ? persistedSource.source : ''),
          )
          const [errorKey, setErrorKey] = React.useState(null)
          const [status, setStatus] = React.useState('idle')
          const [jobKind, setJobKind] = React.useState(null)
          const [confirmRemove, setConfirmRemove] = React.useState(false)
          const [pendingFocus, setPendingFocus] = React.useState(null)
          const jobRef = React.useRef(null)
          const writeSeq = React.useRef(0)
          const requestedRef = React.useRef({})
          const lastPersistedImage = React.useRef(persisted.image)
          const urlDirtyRef = React.useRef(false)
          const fileInputRef = React.useRef(null)
          const chooseButtonRef = React.useRef(null)
          const removeTriggerRef = React.useRef(null)
          const confirmRemoveRef = React.useRef(null)
          const rangeTimerRef = React.useRef(null)
          const baseId = React.useId()
          const urlInputId = `${baseId}-url`
          const urlHintId = `${baseId}-url-hint`
          const removeConfirmId = `${baseId}-remove-confirm`
          const opacityId = `${baseId}-opacity`
          const dimId = `${baseId}-dim`
          const blurId = `${baseId}-blur`

          React.useEffect(() => {
            if (lastPersistedImage.current === persisted.image) return
            lastPersistedImage.current = persisted.image
            if (confirmRemove) {
              setPendingFocus(persistedSource === null ? 'choose' : 'trigger')
            }
            setConfirmRemove(false)
            if (urlDirtyRef.current) return
            setUrlDraft(persistedSource?.kind === 'url' ? persistedSource.source : '')
          }, [persisted.image, persistedSource])

          React.useEffect(() => () => {
            if (rangeTimerRef.current !== null) {
              window.clearTimeout(rangeTimerRef.current)
              rangeTimerRef.current = null
            }
          }, [])

          const ready = snapshot.status === 'ready' && snapshot.value !== undefined
          const canEdit = ready && snapshot.writable === true
          const interactive = canEdit && jobKind === null
          const effective = normalizeConfig({ ...persisted, ...pendingFields })
          const hasImage = persistedSource !== null
          const sourceUrl = persistedSource?.kind === 'url' ? persistedSource.source : null
          const sourceLabel = persistedSource === null
            ? ''
            : (persistedSource.kind === 'data' ? translate('source.uploaded') : persistedSource.source)
          const previewImageStyle = buildImageStyle(effective, persistedSource)

          React.useEffect(() => {
            if (pendingFocus === null) return
            let target = null
            if (pendingFocus === 'confirm') target = confirmRemoveRef.current
            else if (pendingFocus === 'trigger') target = removeTriggerRef.current
            else if (pendingFocus === 'choose' && interactive) target = chooseButtonRef.current
            if (target === null || target === undefined) return
            target.focus()
            setPendingFocus(null)
          }, [pendingFocus, interactive, hasImage, confirmRemove])

          function removePending(field, value) {
            setPendingFields((previous) => {
              if (previous[field] !== value) return previous
              const next = { ...previous }
              delete next[field]
              return next
            })
          }

          function setPendingField(field, value) {
            setPendingFields((previous) => ({ ...previous, [field]: value }))
          }

          function beginImageJob(kind) {
            if (jobRef.current !== null) return false
            jobRef.current = kind
            setJobKind(kind)
            return true
          }

          function endImageJob() {
            jobRef.current = null
            setJobKind(null)
          }

          async function submit(ops, failureKey) {
            const sequence = ++writeSeq.current
            setStatus('saving')
            try {
              const accepted = await form.mutate(ops)
              if (writeSeq.current !== sequence) return accepted
              if (accepted) {
                setStatus('saved')
              } else {
                setStatus('idle')
                setErrorKey(failureKey)
              }
              return accepted
            } catch (error) {
              console.warn('[chat-background] settings write failed:', error)
              if (writeSeq.current === sequence) {
                setStatus('idle')
                setErrorKey(failureKey)
              }
              return false
            }
          }

          async function applyField(field, value) {
            // Track the latest intent per field so a quick second action cannot
            // be lost just because the previous Host snapshot is still current.
            if (requestedRef.current[field] === value) return false
            if (requestedRef.current[field] === undefined && persisted[field] === value) {
              // A blur or pointer release without a real change: no write needed.
              removePending(field, value)
              return false
            }
            requestedRef.current[field] = value
            setErrorKey(null)
            const accepted = await submit([{ op: 'set', path: [field], value }], 'error.save')
            if (requestedRef.current[field] === value) {
              delete requestedRef.current[field]
              removePending(field, value)
            }
            return accepted
          }

          async function toggleEnabled() {
            if (!interactive || !hasImage) return
            const next = !effective.enabled
            setPendingField('enabled', next)
            await applyField('enabled', next)
          }

          async function chooseFit(fit) {
            if (!interactive || !hasImage || effective.fit === fit) return
            setPendingField('fit', fit)
            await applyField('fit', fit)
          }

          function cancelRemove() {
            if (!confirmRemove) return
            setPendingFocus('trigger')
            setConfirmRemove(false)
          }

          async function removeImage() {
            if (!interactive || !beginImageJob('remove')) return false
            setConfirmRemove(false)
            setErrorKey(null)
            try {
              const accepted = await submit([
                { op: 'set', path: ['image'], value: '' },
                { op: 'set', path: ['enabled'], value: false },
              ], 'error.save')
              if (accepted) {
                urlDirtyRef.current = false
                setUrlDraft('')
              }
              return accepted
            } finally {
              endImageJob()
            }
          }

          async function onFilePicked(event) {
            const input = event.currentTarget
            const file = input.files && input.files[0] ? input.files[0] : null
            input.value = ''
            if (file === null || !interactive) return
            if (!isAcceptedFile(file)) {
              setStatus('idle')
              setErrorKey('error.fileType')
              return
            }
            if (file.size > LIMITS.maxFileBytes) {
              setStatus('idle')
              setErrorKey('error.fileSize')
              return
            }
            if (!beginImageJob('upload')) return
            setConfirmRemove(false)
            setErrorKey(null)
            setStatus('uploading')
            try {
              const image = await prepareImageFile(file)
              const ops = [{ op: 'set', path: ['image'], value: image }]
              if (!hasImage) ops.push({ op: 'set', path: ['enabled'], value: true })
              const accepted = await submit(ops, 'error.save')
              if (accepted) {
                urlDirtyRef.current = false
                setUrlDraft('')
              }
            } catch (error) {
              const key = error !== null && typeof error === 'object'
                && typeof error.code === 'string'
                && Object.hasOwn(DICTIONARIES.en, error.code)
                ? error.code
                : 'error.fileRead'
              console.warn('[chat-background] image preparation failed:', error)
              setStatus('idle')
              setErrorKey(key)
            } finally {
              endImageJob()
            }
          }

          async function applyUrl() {
            if (!interactive) return
            const normalized = parseHttpUrl(urlDraft)
            if (normalized === null) {
              setStatus('idle')
              setErrorKey('error.url')
              return
            }
            if (!beginImageJob('url')) return
            setConfirmRemove(false)
            setErrorKey(null)
            setStatus('checking')
            try {
              const loaded = await probeImage(normalized)
              if (!loaded) {
                setStatus('idle')
                setErrorKey('error.urlLoad')
                return
              }
              const ops = [{ op: 'set', path: ['image'], value: normalized }]
              if (!hasImage) ops.push({ op: 'set', path: ['enabled'], value: true })
              const accepted = await submit(ops, 'error.save')
              if (accepted) {
                urlDirtyRef.current = false
                setUrlDraft(normalized)
              }
            } catch (error) {
              console.warn('[chat-background] link check failed:', error)
              setStatus('idle')
              setErrorKey('error.urlLoad')
            } finally {
              endImageJob()
            }
          }

          function onRangeInput(field, raw) {
            const value = clampField(field, raw)
            setErrorKey(null)
            setPendingField(field, value)
            if (rangeTimerRef.current !== null) window.clearTimeout(rangeTimerRef.current)
            rangeTimerRef.current = window.setTimeout(() => {
              rangeTimerRef.current = null
              void commitRange(field, value)
            }, 450)
          }

          function flushRange(field, raw) {
            if (rangeTimerRef.current !== null) {
              window.clearTimeout(rangeTimerRef.current)
              rangeTimerRef.current = null
            }
            void commitRange(field, clampField(field, raw))
          }

          async function commitRange(field, raw) {
            const value = clampField(field, raw)
            if (!interactive) return
            await applyField(field, value)
          }

          function page(children) {
            return h('div', { className: 'dshcb-section' },
              h('style', { 'data-dsh-plugin': `${SOURCE}:settings` }, SETTINGS_CSS),
              h('h2', { className: 'dshcb-title' }, translate('section.title')),
              h('p', { className: 'dshcb-lead' }, translate('section.description')),
              errorKey === null
                ? null
                : h('p', { className: 'dshcb-errorBanner', role: 'alert' }, translate(errorKey)),
              children)
          }

          if (snapshot.status === 'loading') {
            return page(h('div', { className: 'dshcb-card' },
              h('p', { className: 'dshcb-state' }, translate('loading'))))
          }
          if (snapshot.status === 'unavailable') {
            return page(h('div', { className: 'dshcb-card' },
              h('p', { className: 'dshcb-state' }, translate('unavailable'))))
          }

          const switchDisabled = !interactive || !hasImage
          const tuningDisabled = !interactive || !hasImage
          const statusKey = status === 'idle' ? null : (STATUS_KEYS[status] ?? null)
          const statusText = statusKey === null ? '' : translate(statusKey)

          const toggleRow = h('div', { className: 'dshcb-row' },
            h('div', { className: 'dshcb-rowText' },
              h('div', { className: 'dshcb-rowTitle' }, translate('enable.label')),
              h('div', { className: 'dshcb-rowHint' },
                hasImage ? translate('enable.hint') : translate('enable.disabledHint'))),
            h('button', {
              type: 'button',
              role: 'switch',
              className: 'dshcb-switch',
              'aria-checked': hasImage && effective.enabled,
              'aria-label': translate('enable.label'),
              title: hasImage ? undefined : translate('enable.disabledHint'),
              disabled: switchDisabled,
              onClick: toggleEnabled,
            }, h('span', { className: 'dshcb-switchThumb' })))

          const preview = hasImage
            ? h('div', {
              className: 'dshcb-preview',
              role: 'img',
              'aria-label': translate('preview.label'),
            },
            previewImageStyle ? h('div', { className: 'dshcb-previewImage', style: previewImageStyle }) : null,
            h('div', { className: 'dshcb-previewDim', style: { opacity: effective.dim } }),
            h('div', { className: 'dshcb-previewMessages' },
              h('div', { className: 'dshcb-previewAssistant' }, translate('preview.assistant')),
              h('div', { className: 'dshcb-previewUser' }, translate('preview.user'))),
            effective.enabled ? null : h('span', { className: 'dshcb-previewOff' }, translate('preview.off')))
            : h('div', { className: 'dshcb-previewEmpty' },
              h('span', { className: 'dshcb-emptyIcon' }, h(ImagePlaceholderIcon)),
              h('span', { className: 'dshcb-emptyTitle' }, translate('source.none')),
              h('span', { className: 'dshcb-emptyHint' }, translate('source.noneHint')))

          const imageField = h('div', { className: 'dshcb-field' },
            h('div', { className: 'dshcb-fieldHead' },
              h('span', { className: 'dshcb-fieldTitle' }, translate('source.title')),
              hasImage
                ? h('span', {
                  className: 'dshcb-source',
                  title: sourceUrl ?? translate('source.uploaded'),
                }, sourceLabel)
                : null),
            preview,
            h('div', { className: 'dshcb-actions' },
              h('button', {
                ref: chooseButtonRef,
                type: 'button',
                className: 'dshcb-button dshcb-primary',
                disabled: !interactive,
                onClick: () => {
                  setConfirmRemove(false)
                  if (fileInputRef.current !== null) fileInputRef.current.click()
                },
              }, jobKind === 'upload'
                ? translate('source.processing')
                : (hasImage ? translate('source.replace') : translate('source.choose'))),
              h('input', {
                ref: fileInputRef,
                className: 'dshcb-fileInput',
                type: 'file',
                accept: ACCEPTED_FILE_TYPES,
                tabIndex: -1,
                'aria-hidden': true,
                onChange: onFilePicked,
              }),
              hasImage
                ? (confirmRemove
                  ? h('span', {
                    className: 'dshcb-confirm',
                    onKeyDown: (event) => {
                      if (event.key !== 'Escape') return
                      event.preventDefault()
                      event.stopPropagation()
                      cancelRemove()
                    },
                  },
                    h('span', {
                      className: 'dshcb-confirmText',
                      id: removeConfirmId,
                    }, translate('source.removeConfirmTitle')),
                    h('button', {
                      ref: confirmRemoveRef,
                      type: 'button',
                      className: 'dshcb-button dshcb-danger',
                      disabled: !interactive,
                      'aria-describedby': removeConfirmId,
                      onClick: () => {
                        setConfirmRemove(false)
                        void removeImage().then((accepted) => {
                          setPendingFocus(accepted ? 'choose' : 'trigger')
                        })
                      },
                    }, translate('source.removeConfirm')),
                    h('button', {
                      type: 'button',
                      className: 'dshcb-button dshcb-ghost',
                      onClick: cancelRemove,
                    }, translate('source.cancel')))
                  : h('button', {
                    ref: removeTriggerRef,
                    type: 'button',
                    className: 'dshcb-button dshcb-ghost',
                    disabled: !interactive,
                    onClick: () => {
                      setPendingFocus('confirm')
                      setConfirmRemove(true)
                    },
                  }, translate('source.remove')))
                : null),
            jobKind === 'upload'
              ? h('div', {
                className: 'dshcb-progress',
                role: 'progressbar',
                'aria-label': translate('source.processing'),
              }, h('span', { className: 'dshcb-progressBar' }))
              : null,
            h('p', { className: 'dshcb-hint' }, translate('source.formats')))

          const urlField = h('div', { className: 'dshcb-field' },
            h('label', { className: 'dshcb-rangeLabel', htmlFor: urlInputId }, translate('source.urlLabel')),
            h('div', { className: 'dshcb-urlRow' },
              h('input', {
                id: urlInputId,
                className: 'dshcb-input',
                type: 'url',
                inputMode: 'url',
                autoComplete: 'off',
                spellCheck: false,
                placeholder: translate('source.urlPlaceholder'),
                maxLength: LIMITS.urlMaxLength,
                value: urlDraft,
                disabled: !interactive,
                'aria-describedby': urlHintId,
                'aria-invalid': errorKey === 'error.url' || errorKey === 'error.urlLoad' ? true : undefined,
                onChange: (event) => {
                  setUrlDraft(event.currentTarget.value)
                  urlDirtyRef.current = true
                  if (errorKey === 'error.url' || errorKey === 'error.urlLoad') setErrorKey(null)
                },
                onKeyDown: (event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    void applyUrl()
                  }
                },
              }),
              h('button', {
                type: 'button',
                className: 'dshcb-button dshcb-outline',
                disabled: !interactive,
                onClick: () => { void applyUrl() },
              }, jobKind === 'url' ? translate('status.checking') : translate('source.urlApply'))),
            jobKind === 'url'
              ? h('div', {
                className: 'dshcb-progress',
                role: 'progressbar',
                'aria-label': translate('status.checking'),
              }, h('span', { className: 'dshcb-progressBar' }))
              : null,
            h('p', { className: 'dshcb-hint', id: urlHintId }, translate('source.urlHint')))

          const fitField = h('div', { className: 'dshcb-field' },
            h('div', { className: 'dshcb-fieldTitle' }, translate('fit.title')),
            h('div', { className: 'dshcb-segment', role: 'group', 'aria-label': translate('fit.title') },
              ['cover', 'contain'].map((value) => h('button', {
                key: value,
                type: 'button',
                className: 'dshcb-segmentButton',
                'aria-pressed': effective.fit === value,
                disabled: tuningDisabled,
                onClick: () => { void chooseFit(value) },
              }, translate(value === 'contain' ? 'fit.contain' : 'fit.cover')))),
            h('p', { className: 'dshcb-hint' }, translate('fit.hint')))

          const tuningField = h('div', { className: 'dshcb-field' },
            h('div', { className: 'dshcb-fieldTitle' }, translate('tuning.title')),
            h('div', { className: 'dshcb-rangeList' },
              h(RangeControl, {
                id: opacityId,
                label: translate('tuning.opacity'),
                value: effective.opacity,
                display: translate('tuning.percent', { value: Math.round(effective.opacity * 100) }),
                min: 0.05,
                max: 1,
                step: 0.05,
                disabled: tuningDisabled,
                onInput: (value) => { onRangeInput('opacity', value) },
                onCommit: (value) => { flushRange('opacity', value) },
              }),
              h(RangeControl, {
                id: dimId,
                label: translate('tuning.dim'),
                value: effective.dim,
                display: translate('tuning.percent', { value: Math.round(effective.dim * 100) }),
                min: 0,
                max: 0.9,
                step: 0.05,
                disabled: tuningDisabled,
                onInput: (value) => { onRangeInput('dim', value) },
                onCommit: (value) => { flushRange('dim', value) },
              }),
              h(RangeControl, {
                id: blurId,
                label: translate('tuning.blur'),
                value: effective.blur,
                display: translate('tuning.px', { value: Math.round(effective.blur) }),
                min: 0,
                max: 24,
                step: 1,
                disabled: tuningDisabled,
                onInput: (value) => { onRangeInput('blur', value) },
                onCommit: (value) => { flushRange('blur', value) },
              })))

          const foot = h('div', { className: 'dshcb-foot' },
            h('p', { className: 'dshcb-status', role: 'status', 'aria-live': 'polite' },
              statusText),
            status !== 'idle' && status !== 'saved' && jobKind === null
              ? h('div', {
                className: 'dshcb-progress',
                role: 'progressbar',
                'aria-label': statusText,
              }, h('span', { className: 'dshcb-progressBar' }))
              : null)

          return page(h(React.Fragment, null,
            canEdit ? null : h('p', { className: 'dshcb-notice' }, translate('readOnly')),
            h('div', { className: 'dshcb-card' },
              toggleRow,
              imageField,
              urlField,
              fitField,
              tuningField,
              foot)))
        }

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: ENTRY_ID,
          order: 30,
          label: () => t('section.title'),
          locale: NS,
        }, ChatBackgroundSettings))

        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon',
          id: ENTRY_ID,
        }, SettingsIcon))

        // Late in the HOC order so layout-neutral layers (for example the Hero
        // whale) stay outside this real wrapper. With an active image, a
        // two-cell grid lays the backdrop behind the conversation without
        // creating a stacking context, so popovers and the composer keep their
        // normal z-order. With no active image the wrapper and its content
        // collapse to display: contents.
        ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
          name: 'conversation.hero.frame',
          id: 'chat-background',
          order: 1000,
        }, ChatBackgroundFrame))
      },
    }
  },
})
