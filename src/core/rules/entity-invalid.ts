import { isNamedEntity } from '../named-entities'
import { Rule } from '../types'

export default {
  id: 'entity-invalid',
  description: 'Named character references must be valid HTML entities.',
  init(parser, reporter) {
    parser.addListener('text,tagstart', (event) => {
      let { line, col } = event
      let cursor = 0

      const check = (value: string, offset: number) => {
        const reference = /&([a-zA-Z0-9]+);/g
        let match

        while ((match = reference.exec(value))) {
          if (isNamedEntity(match[1])) {
            continue
          }

          // Matches are in source order. Scan each line break only once.
          while (cursor < offset + match.index) {
            if (event.raw[cursor] === '\n') {
              line++
              col = 1
            } else {
              col++
            }
            cursor++
          }
          reporter.error(
            `Unknown named character reference "${match[0]}".`,
            line,
            col,
            this,
            match[0]
          )
        }
      }

      if (event.type === 'text') {
        check(event.raw, 0)
      } else {
        const attrsStart = event.tagName.length + 1
        for (const attr of event.attrs) {
          if (attr.value) {
            const valueStart = attr.index + attr.raw.lastIndexOf(attr.value)
            check(attr.value, attrsStart + valueStart)
          }
        }
      }
    })
  },
} as Rule
