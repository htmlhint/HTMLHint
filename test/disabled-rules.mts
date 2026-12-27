// Run `npm run build` first to generate the package declarations in dist.
import { HTMLHint } from 'htmlhint'

HTMLHint.verify('<a href="/">Home</a>', {
  'href-abs-or-rel': false,
  'id-class-value': false,
  'tags-check': false,
})

// @ts-expect-error Only supported modes and false are valid.
HTMLHint.verify('', { 'href-abs-or-rel': 'invalid' })
