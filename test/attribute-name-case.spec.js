const HTMLHint = require('../dist/htmlhint.js').HTMLHint
const HTMLParser = require('../dist/htmlhint.js').HTMLParser

// HTML attribute names are ASCII case insensitive
describe('Attribute names in uppercase', () => {
  const validCode = {
    'alt-require': '<IMG SRC="a.png" ALT="a">',
    'button-type-require': '<BUTTON TYPE="button">a</BUTTON>',
    'form-method-require': '<FORM METHOD="get"></FORM>',
    'frame-title-require': '<IFRAME TITLE="a"></IFRAME>',
    'head-script-disabled':
      '<HEAD><SCRIPT TYPE="application/ld+json">{}</SCRIPT></HEAD>',
    'html-lang-require': '<HTML LANG="en"></HTML>',
    'input-requires-label': '<LABEL FOR="a">a</LABEL><INPUT ID="a">',
    'link-rel-canonical-require':
      '<HEAD><LINK REL="canonical" HREF="https://example.com/"></HEAD>',
    'meta-charset-require': '<HEAD><META CHARSET="utf-8"></HEAD>',
    'meta-description-require':
      '<HEAD><META NAME="description" CONTENT="a"></HEAD>',
    'meta-viewport-require':
      '<HEAD><META NAME="viewport" CONTENT="width=device-width"></HEAD>',
  }

  Object.entries(validCode).forEach(([ruleId, code]) => {
    it(`should be recognized by ${ruleId}`, () => {
      expect(HTMLHint.verify(code, { [ruleId]: true })).toEqual([])
    })
  })

  it('should be checked by href-abs-or-rel', () => {
    const messages = HTMLHint.verify('<A HREF="a.html">a</A>', {
      'href-abs-or-rel': 'abs',
    })
    expect(messages.length).toBe(1)
    expect(messages[0].rule.id).toBe('href-abs-or-rel')
  })

  it('should still lint the content of a text/ng-template script', () => {
    const messages = HTMLHint.verify(
      '<SCRIPT TYPE="text/ng-template"><img src="a.png"></SCRIPT>',
      { 'alt-require': true }
    )
    expect(messages.length).toBe(1)
  })

  it('should be available in lowercase and as written from getMapAttrs', () => {
    const attr = { name: 'viewBox', value: 'a', quote: '"', index: 0, raw: '' }
    expect(new HTMLParser().getMapAttrs([attr])).toEqual({
      viewBox: 'a',
      viewbox: 'a',
    })
  })
})
