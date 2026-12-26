import { Rule } from '../types'

export default {
  id: 'tag-bans',
  description: 'Disallows the HTML tags listed in the rule options.',
  init(parser, reporter, options) {
    const bannedTags = new Set(
      Array.isArray(options)
        ? options
            .filter((tag): tag is string => typeof tag === 'string')
            .map((tag) => tag.toLowerCase())
        : []
    )

    if (bannedTags.size === 0) return

    parser.addListener('tagstart,tagend', (event) => {
      const tagName = event.tagName.toLowerCase()
      if (bannedTags.has(tagName)) {
        reporter.error(
          `The tag [ ${event.tagName} ] is banned.`,
          event.line,
          event.col,
          this,
          event.raw
        )
      }
    })
  },
} as Rule
