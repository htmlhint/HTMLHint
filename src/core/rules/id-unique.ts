import { Rule } from '../types'

export default {
  id: 'id-unique',
  description: 'The value of id attributes must be unique.',
  init(parser, reporter) {
    const seenIds = new Set<string>()

    parser.addListener('tagstart', (event) => {
      const attrs = event.attrs
      let attr
      let id
      const col = event.col + event.tagName.length + 1

      for (let i = 0, l = attrs.length; i < l; i++) {
        attr = attrs[i]

        if (attr.name.toLowerCase() === 'id') {
          id = attr.value

          if (id) {
            if (seenIds.has(id)) {
              reporter.error(
                `The id value [ ${id} ] must be unique.`,
                event.line,
                col + attr.index,
                this,
                attr.raw
              )
            } else {
              seenIds.add(id)
            }
          }
          break
        }
      }
    })
  },
} as Rule
