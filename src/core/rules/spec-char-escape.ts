import { Rule } from '../types'

// Name subsets adapted from the WHATWG HTML Standard (CC BY 4.0).
// https://html.spec.whatwg.org/multipage/named-characters.html
// Only these names can be decoded without a semicolon.
// cspell:disable
const legacyNames = [
  'AElig',
  'AMP',
  'Aacute',
  'Acirc',
  'Agrave',
  'Aring',
  'Atilde',
  'Auml',
  'COPY',
  'Ccedil',
  'ETH',
  'Eacute',
  'Ecirc',
  'Egrave',
  'Euml',
  'GT',
  'Iacute',
  'Icirc',
  'Igrave',
  'Iuml',
  'LT',
  'Ntilde',
  'Oacute',
  'Ocirc',
  'Ograve',
  'Oslash',
  'Otilde',
  'Ouml',
  'QUOT',
  'REG',
  'THORN',
  'Uacute',
  'Ucirc',
  'Ugrave',
  'Uuml',
  'Yacute',
  'aacute',
  'acirc',
  'acute',
  'aelig',
  'agrave',
  'amp',
  'aring',
  'atilde',
  'auml',
  'brvbar',
  'ccedil',
  'cedil',
  'cent',
  'copy',
  'curren',
  'deg',
  'divide',
  'eacute',
  'ecirc',
  'egrave',
  'eth',
  'euml',
  'frac12',
  'frac14',
  'frac34',
  'gt',
  'iacute',
  'icirc',
  'iexcl',
  'igrave',
  'iquest',
  'iuml',
  'laquo',
  'lt',
  'macr',
  'micro',
  'middot',
  'nbsp',
  'not',
  'ntilde',
  'oacute',
  'ocirc',
  'ograve',
  'ordf',
  'ordm',
  'oslash',
  'otilde',
  'ouml',
  'para',
  'plusmn',
  'pound',
  'quot',
  'raquo',
  'reg',
  'sect',
  'shy',
  'sup1',
  'sup2',
  'sup3',
  'szlig',
  'thorn',
  'times',
  'uacute',
  'ucirc',
  'ugrave',
  'uml',
  'uuml',
  'yacute',
  'yen',
  'yuml',
]

// Only complete names that start with a legacy name can override its match.
const longerNames = [
  'centerdot',
  'copysr',
  'divideontimes',
  'gtcc',
  'gtcir',
  'gtdot',
  'gtlPar',
  'gtquest',
  'gtrapprox',
  'gtrarr',
  'gtrdot',
  'gtreqless',
  'gtreqqless',
  'gtrless',
  'gtrsim',
  'ltcc',
  'ltcir',
  'ltdot',
  'lthree',
  'ltimes',
  'ltlarr',
  'ltquest',
  'ltrPar',
  'ltri',
  'ltrie',
  'ltrif',
  'notin',
  'notinE',
  'notindot',
  'notinva',
  'notinvb',
  'notinvc',
  'notni',
  'notniva',
  'notnivb',
  'notnivc',
  'parallel',
  'timesb',
  'timesbar',
  'timesd',
]
// cspell:enable

const legacyPrefix = new RegExp(`^&(?:${legacyNames.join('|')})`)
const completeNames = new Set([...legacyNames, ...longerNames])

// The parser already handles script and style content as CDATA.
const rawTextElement = /^(?:iframe|noembed|noframes|plaintext|xmp)$/i

function getUnterminatedReference(reference: string): string | undefined {
  if (reference.startsWith('&#')) {
    return reference.endsWith(';') ? undefined : reference
  }

  // A complete longer name takes precedence over its legacy prefix.
  if (reference.endsWith(';') && completeNames.has(reference.slice(1, -1))) {
    return undefined
  }

  return legacyPrefix.exec(reference)?.[0]
}

export default {
  id: 'spec-char-escape',
  description: 'Special characters must be escaped.',
  init(parser, reporter) {
    let rawTextTag = ''
    let inTextarea = false
    parser.addListener('tagstart', ({ tagName, close }) => {
      inTextarea = tagName.toLowerCase() === 'textarea' && !close
      if (!rawTextTag && rawTextElement.test(tagName)) {
        rawTextTag = tagName.toLowerCase()
      }
    })
    parser.addListener('tagend', ({ tagName }) => {
      inTextarea = false
      if (rawTextTag !== 'plaintext' && rawTextTag === tagName.toLowerCase()) {
        rawTextTag = ''
      }
    })

    parser.addListener('text', (event) => {
      const raw = event.raw
      const reSpecChar =
        /[<>]|&(?:#[xX][\dA-Fa-f]+|#\d+|[A-Za-z][A-Za-z0-9]*);?/g
      let match

      while ((match = reSpecChar.exec(raw))) {
        let message: string
        if (match[0].startsWith('&')) {
          if (rawTextTag) {
            continue
          }
          const reference = getUnterminatedReference(match[0])
          if (!reference) {
            continue
          }
          message = `Character reference [ ${reference} ] must end with a semicolon.`
        } else if (inTextarea) {
          continue // can't start a tag here
        } else {
          message = `Special characters must be escaped : [ ${match[0]} ].`
        }
        const fixedPos = parser.fixPos(event, match.index)
        reporter.error(message, fixedPos.line, fixedPos.col, this, raw)
      }
    })
  },
} as Rule
