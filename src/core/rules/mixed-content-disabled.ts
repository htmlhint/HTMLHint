import { Rule } from '../types'

// Attributes that make the browser load a resource into the page. Links that
// the user has to follow, such as <a href>, are not mixed content.
const resourceAttrs = new Map<string, string[]>([
  ['audio', ['src']],
  ['embed', ['src']],
  ['frame', ['src']],
  ['iframe', ['src']],
  // SVG images
  ['image', ['href', 'xlink:href']],
  // data-src is a common convention of lazy loading scripts
  ['img', ['src', 'srcset', 'data-src']],
  ['input', ['src']],
  ['link', ['href', 'imagesrcset']],
  ['object', ['data']],
  ['script', ['src']],
  ['source', ['src', 'srcset']],
  ['track', ['src']],
  ['video', ['src', 'poster']],
])

// Values of <link rel> that load the linked resource
const resourceRels = [
  'apple-touch-icon',
  'icon',
  'manifest',
  'modulepreload',
  'prefetch',
  'preload',
  'stylesheet',
]

// Browsers trust the local machine, so its resources are not mixed content
const localHost = /^(?:(?:.*\.)?localhost\.?|127(?:\.\d+){3}|\[::1\])$/

function isInsecureUrl(url: string): boolean {
  try {
    // Relative URLs are resolved against a page that is served over HTTPS
    const { protocol, hostname } = new URL(url, 'https://example.com/')
    return protocol === 'http:' && !localHost.test(hostname)
  } catch {
    // Not a valid URL, such as one with a template placeholder as its host
    return /^\s*http:/i.test(url)
  }
}

/** Splits a value on the characters that HTML treats as whitespace */
function splitWords(value: string): string[] {
  return value.split(/[\t\n\f\r ]+/)
}

/** Returns the URLs of a srcset value, such as "small.png 1x, big.png 2x" */
function getSrcsetUrls(srcset: string): string[] {
  const urls: string[] = []
  let inDescriptor = false

  for (let token of splitWords(srcset)) {
    if (inDescriptor) {
      const comma = token.indexOf(',')
      if (comma === -1) {
        continue
      }
      token = token.slice(comma + 1)
    }

    const url = token.replace(/^,+/, '')
    if (url) {
      let end = url.length
      while (url[end - 1] === ',') {
        end--
      }
      urls.push(url.slice(0, end))
    }
    // A URL can contain commas, but a comma at its end starts the next one
    inDescriptor = url !== '' && !url.endsWith(',')
  }

  return urls
}

export default {
  id: 'mixed-content-disabled',
  description: 'Resources must not be loaded over insecure HTTP.',
  init(parser, reporter) {
    parser.addListener('tagstart', (event) => {
      // HTML tag and attribute names are ASCII case insensitive
      const tagName = event.tagName.toLowerCase()
      const attrNames = resourceAttrs.get(tagName) ?? []
      const col = event.col + event.tagName.length + 1

      const getValue = (name: string) =>
        event.attrs
          .find((attr) => attr.name.toLowerCase() === name)
          ?.value.toLowerCase() ?? ''

      if (tagName === 'input' && getValue('type') !== 'image') {
        return
      }

      const rels = splitWords(getValue('rel'))
      if (
        tagName === 'link' &&
        !rels.some((rel) => resourceRels.includes(rel))
      ) {
        return
      }

      for (const attr of event.attrs) {
        const attrName = attr.name.toLowerCase()

        if (
          !attrNames.includes(attrName) ||
          (attrName === 'imagesrcset' &&
            !(rels.includes('preload') && getValue('as') === 'image'))
        ) {
          continue
        }

        const urls = attrName.endsWith('srcset')
          ? getSrcsetUrls(attr.value)
          : [attr.value]

        if (urls.some(isInsecureUrl)) {
          reporter.error(
            `The attribute [ ${attr.name} ] of the tag [ ${tagName} ] must not load a resource over insecure HTTP.`,
            event.line,
            col + attr.index,
            this,
            attr.raw
          )
        }
      }
    })
  },
} as Rule
