const HTMLHint = require('../dist/htmlhint.js').HTMLHint

describe('Core', () => {
  it('Set false to rule no effected should result in an error', () => {
    const code = '<img src="test.gif" />'
    const messages = HTMLHint.verify(code, { 'alt-require': false })
    expect(messages.length).toBe(0)
  })

  it('Not load default ruleset when use undefined ruleset should result in an error', () => {
    const code =
      '<P ATTR=\'1\' id="a">><div id="a"><img src="" a="1" a="2"/></div>'
    const messages = HTMLHint.verify(code)
    expect(messages.length).toBe(9)
  })

  it('Not load default ruleset when use empty ruleset should result in an error', () => {
    const code =
      '<P ATTR=\'1\' id="a">><div id="a"><img src="" a="1" a="2"/></div>'
    const messages = HTMLHint.verify(code, {})
    expect(messages.length).toBe(9)
  })

  it('Inline ruleset not worked should result in an error', () => {
    // With value = 'true'
    let code = '<!-- htmlhint alt-require:true -->\r\n<img src="test.gif" />'
    let messages = HTMLHint.verify(code, {
      'alt-require': false,
    })

    expect(messages.length).toBe(1)
    expect(messages[0].rule.id).toBe('alt-require')
    expect(messages[0].line).toBe(2)
    expect(messages[0].col).toBe(5)

    // Without value
    code = '<!-- htmlhint alt-require -->\r\n<img src="test.gif" />'
    messages = HTMLHint.verify(code, {
      'alt-require': false,
    })

    expect(messages.length).toBe(1)
    expect(messages[0].rule.id).toBe('alt-require')
    expect(messages[0].line).toBe(2)
    expect(messages[0].col).toBe(5)

    // With value = 'false'
    code = '<!-- htmlhint alt-require:false -->\r\n<img src="test.gif" />'
    messages = HTMLHint.verify(code, {
      'alt-require': true,
    })
    expect(messages.length).toBe(0)

    // Without rule
    code = '<!-- htmlhint -->\r\n<img src="test.gif" />'
    messages = HTMLHint.verify(code, {
      'alt-require': false,
    })

    expect(messages.length).toBe(0)
  })

  it.each(['underline', '"underline"'])(
    'Inline ruleset should accept the string value %s',
    (value) => {
      const code = `<!-- htmlhint tag-pair,id-class-value:${value} -->\r\n<div id="fooBar"><p></div>`
      const messages = HTMLHint.verify(code, { 'tag-pair': false })

      expect(messages.map(({ rule, line }) => [rule.id, line])).toEqual([
        ['id-class-value', 2],
        ['tag-pair', 2],
      ])
      expect(messages[0].message).toContain('split by an underscore')
    }
  )

  it('Inline ruleset after blank lines should keep the line numbers', () => {
    const code = '\n\n<!-- htmlhint alt-require:true -->\n<img src="a.png">'
    const messages = HTMLHint.verify(code, { 'tag-pair': true })

    expect(messages.map(({ rule, line }) => [rule.id, line])).toEqual([
      ['alt-require', 4],
    ])
  })

  describe('YAML front matter', () => {
    const ruleset = {
      'alt-require': true,
      'doctype-first': true,
      'space-tab-mixed-disabled': 'tab',
      'spec-char-escape': true,
    }
    const verify = (code) =>
      HTMLHint.verify(code, ruleset).map(({ rule, line }) => [rule.id, line])

    it('should not be linted', () => {
      const code = [
        '---',
        'title: 1 < 2 & "<img>"',
        'tags:',
        '  - html',
        '---',
        '<!DOCTYPE html>',
        '<html></html>',
      ].join('\n')

      expect(verify(code)).toEqual([])
    })

    it.each([
      ['LF', '---\ntitle: a < b\n---\n', 4],
      ['CRLF', '---\r\ntitle: a < b\r\n---\r\n', 4],
      ['a byte order mark', '\uFEFF---\ntitle: a < b\n---\n', 4],
      ['spaces after the dashes', '--- \ntitle: a < b\n---\t\n', 4],
      ['three dots at the end', '---\ntitle: a < b\n...\n', 4],
      ['dashes in a value', '---\ntitle: a < b ---\n---\n', 4],
      ['a longer row of dashes', '---\ntitle: a < b\n----\n---\n', 5],
      ['no content', '---\n---\n', 3],
    ])('should keep the line numbers with %s', (_, frontMatter, line) => {
      expect(verify(`${frontMatter}<!DOCTYPE html><img src="a.png">`)).toEqual([
        ['alt-require', line],
      ])
    })

    it('should end at the first closing line', () => {
      const code =
        '---\ntitle: a\n---\n<!DOCTYPE html>\n<p>a < b</p>\n---\n<p></p>'

      expect(verify(code)).toEqual([['spec-char-escape', 5]])
    })

    it('can be the whole file', () => {
      expect(verify('---\ntitle: a < b\n---')).toEqual([['doctype-first', 3]])
    })

    it('should allow an inline ruleset after it', () => {
      const code =
        '---\ntitle: a < b\n---\n<!-- htmlhint alt-require:false,src-not-empty:true -->\n<!DOCTYPE html>\n<img src="">'

      expect(verify(code)).toEqual([['src-not-empty', 6]])
    })

    it('should keep the lines of disable comments', () => {
      const code =
        '---\ntitle: a\n---\n<!DOCTYPE html>\n<!-- htmlhint-disable-next-line -->\n<img src="a.png">\n<img src="b.png">'

      expect(verify(code)).toEqual([['alt-require', 7]])
    })

    it.each([
      ['is not closed', '---\na < b\n'],
      ['is not at the start', '<!DOCTYPE html>\n---\na < b\n---\n'],
      ['has text after the dashes', '--- a\na < b\n---\n'],
      ['has four dashes', '----\na < b\n----\n'],
    ])('should still lint a block that %s', (_, code) => {
      const ids = verify(code).map(([id]) => id)
      expect(ids).toContain('spec-char-escape')
    })
  })

  it('Show formatted result should not result in an error', () => {
    const code =
      'tttttttttttttttttttttttttttttttttttt<div>中文<img src="test.gif" />tttttttttttttttttttttttttttttttttttttttttttttt'
    const messages = HTMLHint.verify(code, {
      'tag-pair': true,
      'alt-require': true,
    })
    let arrLogs = HTMLHint.format(messages)
    expect(arrLogs.length).toBe(4)

    arrLogs = HTMLHint.format(messages, {
      colors: true,
      indent: 4,
    })
    const log = arrLogs[0]
    expect(/\[37m/.test(log)).toBe(true)
    expect(/ {4}L1 /.test(log)).toBe(true)
    expect(/|\.\.\./.test(log)).toBe(true)
    expect(/t\.\.\./.test(log)).toBe(true)
  })

  describe('Disable/enable comments', () => {
    it('htmlhint-disable should disable all rules for following lines', () => {
      const code = `<!-- htmlhint-disable -->
<div class="foo">Lorem</div>
<div class="bar">Ipsum</div>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
      })
      expect(messages.length).toBe(0)
    })

    it('htmlhint-disable-next-line should disable all rules for next line', () => {
      const code = `<!-- htmlhint-disable-next-line -->
<div CLASS="foo">Lorem</div>
<div class="bar">Ipsum</div>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
      })
      // Line 2 should be disabled (no errors), line 3 is valid (no errors)
      expect(messages.length).toBe(0)
    })

    it('should limit a mixed-case disable-next-line to the next line', () => {
      const code = `<!-- HTMLHint-Disable-Next-Line attr-lowercase -->
<div CLASS="foo"></div>
<div CLASS="bar"></div>`
      const messages = HTMLHint.verify(code, { 'attr-lowercase': true })
      expect(messages.map(({ line }) => line)).toEqual([3])
    })

    it('should not treat -next-line in a rule name as a directive suffix', () => {
      const code = `<!-- htmlhint-disable attr-lowercase custom-next-line -->
<div CLASS="foo"></div>
<div CLASS="bar"></div>`
      const messages = HTMLHint.verify(code, { 'attr-lowercase': true })
      expect(messages).toHaveLength(0)
    })

    it('htmlhint-disable with specific rule should disable only that rule', () => {
      const code = `<!-- htmlhint-disable attr-lowercase -->
<div CLASS="foo">Lorem</div>
<div CLASS="bar">Ipsum</div>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
        'tag-pair': true,
      })
      // attr-lowercase should be disabled, but tag-pair should still work
      expect(messages.length).toBe(0)
    })

    it('htmlhint-disable-next-line with specific rule should disable only that rule for next line', () => {
      const code = `<!-- htmlhint-disable-next-line attr-lowercase -->
<div CLASS="foo">Lorem</div>
<div CLASS="bar">Ipsum</div>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
      })
      // Line 2 should not have errors (disabled), line 3 should have errors
      expect(messages.length).toBe(1)
      expect(messages[0].line).toBe(3)
      expect(messages[0].rule.id).toBe('attr-lowercase')
    })

    it('htmlhint-enable should re-enable rules', () => {
      const code = `<!-- htmlhint-disable -->
<div CLASS="foo1">Lorem</div>
<div CLASS="foo2">Lorem</div>
<!-- htmlhint-enable -->
<div CLASS="bar">Ipsum</div>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
      })
      // Lines 2-3 should be disabled, line 5 should have errors
      expect(messages.length).toBe(1)
      expect(messages[0].line).toBe(5)
      expect(messages[0].rule.id).toBe('attr-lowercase')
    })

    it('htmlhint-disable should work with multiple rules', () => {
      const code = `<!-- htmlhint-disable attr-lowercase tagname-lowercase -->
<DIV CLASS="foo">Lorem</DIV>
<DIV CLASS="bar">Ipsum</DIV>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
        'tagname-lowercase': true,
      })
      expect(messages.length).toBe(0)
    })

    it('htmlhint-disable-next-line should work with multiple rules', () => {
      const code = `<!-- htmlhint-disable-next-line attr-lowercase tagname-lowercase -->
<DIV CLASS="foo">Lorem</DIV>
<DIV CLASS="bar">Ipsum</DIV>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
        'tagname-lowercase': true,
      })
      // Line 2 should be disabled, line 3 should have errors
      // Filter to only check the rules we care about
      const relevantMessages = messages.filter(
        (m) =>
          m.rule.id === 'attr-lowercase' || m.rule.id === 'tagname-lowercase'
      )
      // Line 2 should have no errors (disabled)
      const line2Messages = relevantMessages.filter((m) => m.line === 2)
      expect(line2Messages.length).toBe(0)
      // Line 3 should have errors
      const line3Messages = relevantMessages.filter((m) => m.line === 3)
      expect(line3Messages.length).toBeGreaterThan(0)
      expect(line3Messages.some((m) => m.rule.id === 'attr-lowercase')).toBe(
        true
      )
      expect(line3Messages.some((m) => m.rule.id === 'tagname-lowercase')).toBe(
        true
      )
    })

    it('should still report errors when rules are not disabled', () => {
      const code = `<div CLASS="foo">Lorem</div>
<div class="bar">Ipsum</div>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
      })
      // Line 1 should have an error
      expect(messages.length).toBe(1)
      expect(messages[0].line).toBe(1)
      expect(messages[0].rule.id).toBe('attr-lowercase')
    })

    it('should handle disable comments on same line as code', () => {
      const code = `<div CLASS="foo">Lorem</div> <!-- htmlhint-disable-next-line attr-lowercase -->
<div CLASS="bar">Ipsum</div>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
      })
      // Line 1 should have error, line 2 should be disabled
      expect(messages.length).toBe(1)
      expect(messages[0].line).toBe(1)
      expect(messages[0].rule.id).toBe('attr-lowercase')
    })

    it('should handle disable and enable comments on the same line', () => {
      const code = `<!-- htmlhint-disable --><div CLASS="foo">Lorem</div><!-- htmlhint-enable -->
<div CLASS="bar">Ipsum</div>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
      })
      // Line 1 should be disabled, line 2 should have error
      expect(messages.length).toBe(1)
      expect(messages[0].line).toBe(2)
      expect(messages[0].rule.id).toBe('attr-lowercase')
    })

    it('should handle several disable-next-line comments on the same line', () => {
      const code = `<!-- htmlhint-disable-next-line attr-lowercase --><!-- htmlhint-disable-next-line alt-require -->
<img SRC="foo.png">`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
        'alt-require': true,
      })
      expect(messages.length).toBe(0)
    })

    it('should keep rules disabled when a later comment disables another rule', () => {
      const code = `<!-- htmlhint-disable attr-lowercase -->
<!-- htmlhint-disable tagname-lowercase -->
<DIV CLASS="foo">Lorem</DIV>
<!-- htmlhint-enable -->
<div CLASS="bar">Ipsum</div>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
        'tagname-lowercase': true,
      })
      expect(messages.map(({ rule, line }) => [rule.id, line])).toEqual([
        ['attr-lowercase', 5],
      ])
    })

    it('should keep all rules disabled when a later comment names one rule', () => {
      const code = `<!-- htmlhint-disable -->
<!-- htmlhint-disable tagname-lowercase -->
<DIV CLASS="foo">Lorem</DIV>`
      const messages = HTMLHint.verify(code, {
        'attr-lowercase': true,
        'tagname-lowercase': true,
      })
      expect(messages.length).toBe(0)
    })
  })

  it('Inline ruleset should not leak into later verify calls', () => {
    const ruleset = { 'tag-pair': true }
    HTMLHint.verify(
      '<!-- htmlhint alt-require:true --><img src="a.png">',
      ruleset
    )
    expect(ruleset).toEqual({ 'tag-pair': true })

    HTMLHint.verify('<!-- htmlhint alt-require:true --><img src="a.png">')
    const messages = HTMLHint.verify('<img src="a.png">')
    expect(messages.filter((m) => m.rule.id === 'alt-require').length).toBe(0)
  })

  it.each([
    ['the given filepath', ['pages/index.html'], 'pages/index.html'],
    ['an empty string by default', [], ''],
  ])('should pass %s to rules in the start event', (_, args, expected) => {
    const id = 'filepath-test'
    const filepaths = []
    HTMLHint.addRule({
      id,
      description: 'Records the filepath of the start event',
      init(parser) {
        parser.addListener('start', (event) => filepaths.push(event.filepath))
      },
    })

    try {
      HTMLHint.verify('<p></p>', { [id]: true }, ...args)
    } finally {
      delete HTMLHint.rules[id]
    }
    expect(filepaths).toEqual([expected])
  })

  it.each([
    ['ruleset', '<!-- htmlhint '],
    ['disable', '<!-- htmlhint-disable '],
  ])('should handle an unclosed %s comment in linear time', (_, comment) => {
    const code = comment + ' '.repeat(5000)
    const start = Date.now()
    HTMLHint.verify(code, { 'alt-require': true })
    // Backtracking over the spaces takes more than 10 seconds
    expect(Date.now() - start).toBeLessThan(1000)
  })

  it.each([
    ['extra spaces', '<!--  htmlhint   alt-require:true   -->'],
    ['line breaks around the rules', '<!-- htmlhint\nalt-require:true\n-->'],
  ])('should parse an inline ruleset with %s', (_, comment) => {
    const messages = HTMLHint.verify(`${comment}<img src="a.png">`, {
      'alt-require': false,
    })
    expect(messages.length).toBe(1)
  })

  it('should not read past the end of an empty htmlhint comment', () => {
    const code = '<!-- htmlhint --><img src="a.png"><!-- end -->'
    const messages = HTMLHint.verify(code, { 'alt-require': true })
    expect(messages.length).toBe(1)
  })

  it.each([
    ['extra spaces', '<!--  htmlhint-disable   alt-require   -->'],
    ['line breaks', '<!-- htmlhint-disable\nalt-require\n-->\n'],
  ])('should parse a disable comment with %s', (_, comment) => {
    const messages = HTMLHint.verify(`${comment}\n<img src="a.png">`, {
      'alt-require': true,
    })
    expect(messages.length).toBe(0)
  })
})
