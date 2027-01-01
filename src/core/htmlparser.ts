export interface Attr {
  name: string
  value: string
  quote: string
  index: number
  raw: string
}

export interface Block {
  tagName: string
  attrs: Attr[]
  type: string
  raw: string
  pos: number
  line: number
  col: number
  content: string
  long: boolean
  close: string
  lastEvent?: Partial<Block>
  filepath?: string
}

export type Listener = (event: Block) => void

export default class HTMLParser {
  public lastEvent: Partial<Block> | null

  private _listeners: { [type: string]: Listener[] }
  private _mapCdataTags: { [tagName: string]: boolean }
  private _arrBlocks: Array<Partial<Block>>

  public constructor() {
    this._listeners = {}
    this._mapCdataTags = this.makeMap('script,style')
    this._arrBlocks = []
    this.lastEvent = null
  }

  public makeMap(str: string): {
    [key: string]: boolean
  } {
    const obj: { [key: string]: boolean } = {}
    const items = str.split(',')

    for (let i = 0; i < items.length; i++) {
      obj[items[i]] = true
    }

    return obj
  }

  public parse(html: string, filepath: string = ''): void {
    const mapCdataTags = this._mapCdataTags

    const regTag =
      // eslint-disable-next-line no-control-regex
      /<(?:\/([^\s>]+)\s*|!--([\s\S]*?)--|!([^>]*?)|([\w\-:]+)((?:\s+[^\s"'>\/=\x00-\x0F\x7F\x80-\x9F]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]*))?)*?)\s*(\/?))>/g
    const regAttr =
      // eslint-disable-next-line no-control-regex
      /\s*([^\s"'>\/=\x00-\x0F\x7F\x80-\x9F]+)(?:\s*=\s*(?:(")([^"]*)"|(')([^']*)'|([^\s"'>]*)))?/g
    const regLine = /\r?\n/g

    let match: RegExpExecArray | null
    let matchIndex: number
    let lastIndex = 0
    let tagName: string
    let arrAttrs: Attr[]
    let tagCDATA: string | null = null
    let attrsCDATA: Attr[] | undefined
    let arrCDATA: string[] = []
    let lastCDATAIndex = 0
    let hasTextareaEnd = true
    let text: string
    let lastLineIndex = 0
    let line = 1
    const arrBlocks = this._arrBlocks

    this.fire('start', {
      pos: 0,
      line: 1,
      col: 1,
      filepath: filepath,
    })

    // Do not ignore validation inside <script type="ng/template"> template
    const isMapCdataTagsRequired = () => {
      const attrType = arrAttrs.find(
        (attr) => attr.name.toLowerCase() === 'type'
      ) || {
        value: '',
      }

      return (
        mapCdataTags[tagName.toLowerCase()] &&
        attrType.value.indexOf('text/ng-template') === -1
      )
    }

    // Memory block
    const saveBlock = (
      type: string,
      raw: string,
      pos: number,
      data?: Partial<Block>
    ) => {
      const col = pos - lastLineIndex + 1
      if (data === undefined) {
        data = {}
      }
      data.raw = raw
      data.pos = pos
      data.line = line
      data.col = col
      arrBlocks.push(data)
      this.fire(type, data)

      while (regLine.exec(raw)) {
        line++
        lastLineIndex = pos + regLine.lastIndex
      }
    }

    while ((match = regTag.exec(html))) {
      matchIndex = match.index
      if (matchIndex > lastIndex) {
        // Save the previous text or CDATA
        text = html.substring(lastIndex, matchIndex)
        if (tagCDATA) {
          arrCDATA.push(text)
        } else {
          // text
          saveBlock('text', text, lastIndex)
        }
      }
      lastIndex = regTag.lastIndex

      if ((tagName = match[1])) {
        if (tagCDATA && tagName.toLowerCase() === tagCDATA.toLowerCase()) {
          // Output CDATA before closing the label
          text = arrCDATA.join('')
          saveBlock('cdata', text, lastCDATAIndex, {
            tagName: tagCDATA,
            attrs: attrsCDATA,
          })
          tagCDATA = null
          attrsCDATA = undefined
          arrCDATA = []
        }

        if (!tagCDATA) {
          // End of label
          saveBlock('tagend', match[0], matchIndex, {
            tagName: tagName,
          })
          continue
        }
      }

      if (tagCDATA) {
        arrCDATA.push(match[0])
      } else {
        if ((tagName = match[4])) {
          // Label start
          arrAttrs = []
          const attrs = match[5]
          let attrMatch
          let attrMatchCount = 0

          while ((attrMatch = regAttr.exec(attrs))) {
            const name = attrMatch[1]
            const quote = attrMatch[2]
              ? attrMatch[2]
              : attrMatch[4]
                ? attrMatch[4]
                : ''
            const value = attrMatch[3]
              ? attrMatch[3]
              : attrMatch[5]
                ? attrMatch[5]
                : attrMatch[6]
                  ? attrMatch[6]
                  : ''

            arrAttrs.push({
              name: name,
              value: value,
              quote: quote,
              index: attrMatch.index,
              raw: attrMatch[0],
            })
            attrMatchCount += attrMatch[0].length
          }

          if (attrMatchCount === attrs.length) {
            saveBlock('tagstart', match[0], matchIndex, {
              tagName: tagName,
              attrs: arrAttrs,
              close: match[6],
            })

            if (isMapCdataTagsRequired()) {
              tagCDATA = tagName
              attrsCDATA = arrAttrs.concat()
              arrCDATA = []
              lastCDATAIndex = lastIndex

              // Only the end tag closes a script or style, and a `<!` in the
              // code must not hide it
              const regEnd = new RegExp(`</${tagName}\\s*>`, 'gi')
              regEnd.lastIndex = lastIndex
              const endMatch = regEnd.exec(html)
              if (endMatch) {
                regTag.lastIndex = endMatch.index
              }
            } else if (
              tagName.toLowerCase() === 'textarea' &&
              !match[6] &&
              hasTextareaEnd
            ) {
              // Tags and comments in a textarea are text
              const regEnd = /<\/textarea\s*>/gi
              regEnd.lastIndex = lastIndex
              const endMatch = regEnd.exec(html)
              hasTextareaEnd = endMatch !== null
              if (endMatch && endMatch.index > lastIndex) {
                text = html.substring(lastIndex, endMatch.index)
                saveBlock('text', text, lastIndex)
                lastIndex = regTag.lastIndex = endMatch.index
              }
            }
          } else {
            // If a miss match occurs, the current content is matched to text
            saveBlock('text', match[0], matchIndex)
          }
        } else if (match[2] || match[3]) {
          // Comment tag
          saveBlock('comment', match[0], matchIndex, {
            content: match[2] || match[3],
            long: match[2] ? true : false,
          })
        }
      }
    }

    if (tagCDATA && lastCDATAIndex < html.length) {
      // An unfinished script or style still contains CDATA at end of input.
      saveBlock('cdata', html.slice(lastCDATAIndex), lastCDATAIndex, {
        tagName: tagCDATA,
        attrs: attrsCDATA,
      })
    } else if (html.length > lastIndex) {
      // End text
      text = html.substring(lastIndex, html.length)
      saveBlock('text', text, lastIndex)
    }

    this.fire('end', {
      pos: lastIndex,
      line: line,
      col: html.length - lastLineIndex + 1,
    })
  }

  public addListener(types: string, listener: Listener): void {
    const _listeners = this._listeners
    const arrTypes = types.split(/[,\s]/)
    let type

    for (let i = 0, l = arrTypes.length; i < l; i++) {
      type = arrTypes[i]
      if (_listeners[type] === undefined) {
        _listeners[type] = []
      }
      _listeners[type].push(listener)
    }
  }

  public fire(type: string, data?: Partial<Block>): void {
    if (data === undefined) {
      data = {}
    }
    data.type = type

    let listeners: Listener[] = []
    const listenersType = this._listeners[type]
    const listenersAll = this._listeners['all']

    if (listenersType !== undefined) {
      listeners = listeners.concat(listenersType)
    }
    if (listenersAll !== undefined) {
      listeners = listeners.concat(listenersAll)
    }

    const lastEvent = this.lastEvent
    if (lastEvent !== null) {
      delete lastEvent['lastEvent']
      data.lastEvent = lastEvent
    }

    this.lastEvent = data

    for (let i = 0, l = listeners.length; i < l; i++) {
      // TODO: we may improve where data is actually a Block or a Partial<Block>
      // @ts-expect-error
      listeners[i].call(this, data)
    }
  }

  public removeListener(type: string, listener: Listener): void {
    const listenersType: Listener[] | undefined = this._listeners[type]
    if (listenersType !== undefined) {
      for (let i = 0, l = listenersType.length; i < l; i++) {
        if (listenersType[i] === listener) {
          listenersType.splice(i, 1)
          break
        }
      }
    }
  }

  public fixPos(
    event: Block,
    index: number
  ): {
    line: number
    col: number
  } {
    const text = event.raw.substr(0, index)
    const arrLines = text.split(/\r?\n/)
    const lineCount = arrLines.length - 1
    let line = event.line
    let col: number

    if (lineCount > 0) {
      line += lineCount
      col = arrLines[lineCount].length + 1
    } else {
      col = event.col + index
    }

    return {
      line: line,
      col: col,
    }
  }

  public getMapAttrs(arrAttrs: Attr[]): {
    [name: string]: string
  } {
    const mapAttrs: { [name: string]: string } = {}
    let attr: Attr

    for (let i = 0, l = arrAttrs.length; i < l; i++) {
      attr = arrAttrs[i]
      // HTML attribute names are ASCII case insensitive, so rules look them up in
      // lowercase. The name as written stays too, for custom rules that use it.
      mapAttrs[attr.name] = attr.value
      mapAttrs[attr.name.toLowerCase()] = attr.value
    }

    return mapAttrs
  }
}
