import { Block } from '../htmlparser'
import { Rule } from '../types'

export default {
  id: 'tag-pair',
  description: 'Tag must be paired.',
  init(parser, reporter, options) {
    const stack: Array<Pick<Block, 'tagName' | 'line' | 'col' | 'raw'>> = []
    const optionalEndTags = new Set<string>()
    if (Array.isArray(options)) {
      for (const name of options) {
        if (typeof name === 'string') {
          optionalEndTags.add(name.toLowerCase())
        }
      }
    }
    const mapEmptyTags = parser.makeMap(
      'area,base,basefont,bgsound,br,col,frame,hr,img,input,isindex,link,meta,param,embed,track,command,source,keygen,wbr'
    ) //HTML 4.01 + HTML 5

    // Keep optional tags on the stack so explicit end tags still match.
    function missingEndTags(start: number) {
      const tags = []
      let lastEvent
      for (let i = stack.length - 1; i >= start; i--) {
        if (!optionalEndTags.has(stack[i].tagName)) {
          lastEvent ??= stack[i]
          tags.push(`</${stack[i].tagName}>`)
        }
      }
      return { tags: tags.join(''), lastEvent }
    }

    parser.addListener('tagstart', (event) => {
      const tagName = event.tagName.toLowerCase()
      if (mapEmptyTags[tagName] === undefined && !event.close) {
        stack.push({
          tagName: tagName,
          line: event.line,
          col: event.col,
          raw: event.raw,
        })
      }
    })

    parser.addListener('tagend', (event) => {
      const tagName = event.tagName.toLowerCase()

      // Look up the matching start tag
      let pos
      for (pos = stack.length - 1; pos >= 0; pos--) {
        if (stack[pos].tagName === tagName) {
          break
        }
      }

      if (pos >= 0) {
        const { tags, lastEvent } = missingEndTags(pos + 1)
        if (lastEvent) {
          reporter.error(
            `Tag must be paired, missing: [ ${tags} ], start tag match failed [ ${lastEvent.raw} ] on line ${lastEvent.line}.`,
            lastEvent.line || event.line,
            lastEvent.col || event.col,
            this,
            event.raw
          )
        }
        stack.length = pos
      } else {
        reporter.error(
          `Tag must be paired, no start tag: [ ${event.raw} ]`,
          event.line,
          event.col,
          this,
          event.raw
        )
      }
    })

    parser.addListener('end', (event) => {
      const { tags, lastEvent } = missingEndTags(0)
      if (lastEvent) {
        reporter.error(
          `Tag must be paired, missing: [ ${tags} ], open tag match failed [ ${lastEvent.raw} ] on line ${lastEvent.line}.`,
          event.line,
          event.col,
          this,
          ''
        )
      }
    })
  },
} as Rule
