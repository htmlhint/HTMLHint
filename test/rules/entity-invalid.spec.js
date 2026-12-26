const HTMLHint = require('../../dist/htmlhint.js').HTMLHint

const ruleId = 'entity-invalid'
const ruleOptions = { [ruleId]: true }

describe(`Rules: ${ruleId}`, () => {
  it('reports every unknown name at its ampersand', () => {
    // cspell:ignore nsbp
    const code = '<p>&nsbp; and &IDoNotExist;</p>\r\nnext &unknown;'
    expect(HTMLHint.verify(code, ruleOptions)).toMatchObject([
      {
        rule: { id: ruleId },
        type: 'error',
        message: 'Unknown named character reference "&nsbp;".',
        line: 1,
        col: 4,
      },
      { line: 1, col: 15 },
      { line: 2, col: 6 },
    ])
  })

  it('checks quoted and unquoted attribute values across lines', () => {
    const code =
      '<div id="example"\n  title = "a &typo; b &oops;"\n  data-name=abc&error;></div>'
    expect(HTMLHint.verify(code, ruleOptions)).toMatchObject([
      { line: 2, col: 14 },
      { line: 2, col: 23 },
      { line: 3, col: 16 },
    ])
  })

  it('matches complete, case-sensitive names', () => {
    const code = "<p title='&Amp;'>&amp; &AMP; &copycat; &constructor;</p>"
    expect(HTMLHint.verify(code, ruleOptions).map((hint) => hint.raw)).toEqual([
      '&Amp;',
      '&copycat;',
      '&constructor;',
    ])
  })

  it('allows named and numeric references, ordinary ampersands and URLs', () => {
    const code =
      '<a href="?a=1&b=2" title="&quot;A&amp;B&quot;">Q&A &nbsp; &frac12; &#160; &#xA0; &amp;typo;</a>'
    expect(HTMLHint.verify(code, ruleOptions)).toHaveLength(0)
  })

  it('ignores comments, scripts and styles', () => {
    const code =
      '<!-- &unknown; --><script>const s = "&unknown;"</script><style>p::before {content: "&unknown;"}</style>'
    expect(HTMLHint.verify(code, ruleOptions)).toHaveLength(0)
  })

  it('is disabled by default', () => {
    const code =
      '<!DOCTYPE html><html><head><title>Test</title></head><body>&unknown;</body></html>'
    expect(HTMLHint.verify(code)).toHaveLength(0)
  })
})
