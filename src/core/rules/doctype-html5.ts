import { Listener } from '../htmlparser'
import { Rule } from '../types'

export default {
  id: 'doctype-html5',
  description: 'Invalid doctype. Use: "<!DOCTYPE html>"',
  init(parser, reporter) {
    // The HTML standard allows more whitespace, and a legacy string for tools that
    // can't write the short doctype:
    // https://html.spec.whatwg.org/multipage/syntax.html#the-doctype
    const reWhitespace = /[\t\n\f\r ]+/g
    const reDoctype = /^doctype html( system (["'])about:legacy-compat\2)? ?$/i

    const onComment: Listener = (event) => {
      if (
        event.long === false &&
        !reDoctype.test(event.content.replace(reWhitespace, ' '))
      ) {
        reporter.warn(
          'Invalid doctype. Use: "<!DOCTYPE html>"',
          event.line,
          event.col,
          this,
          event.raw
        )
      }
    }

    const onTagStart: Listener = () => {
      parser.removeListener('comment', onComment)
      parser.removeListener('tagstart', onTagStart)
    }

    parser.addListener('comment', onComment)
    parser.addListener('tagstart', onTagStart)
  },
} as Rule
