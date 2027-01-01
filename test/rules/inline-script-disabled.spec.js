const HTMLHint = require('../../dist/htmlhint.js').HTMLHint

const ruleId = 'inline-script-disabled'
const ruleOptions = {}

ruleOptions[ruleId] = true

describe(`Rules: ${ruleId}`, () => {
  it('Inline on event should result in an error', () => {
    const code =
      '<body><img src="test.gif" onclick="alert(1);"><img src="test.gif" onMouseDown="alert(1);"></body>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(2)
    expect(messages[0].rule.id).toBe(ruleId)
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(26)
    expect(messages[0].type).toBe('warning')
    expect(messages[1].col).toBe(66)
  })

  it('onttt should not result in an error', () => {
    const code = '<body><img src="test.gif" onttt="alert(1);"></body>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(0)
  })

  it('Javascript protocol [ javascript: ] should result in an error', () => {
    let code =
      '<body><img src="javascript:alert(1)"><img src=" JAVASCRIPT:alert(1)"></body>'
    let messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(2)
    expect(messages[0].rule.id).toBe(ruleId)
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(11)
    expect(messages[0].type).toBe('warning')
    expect(messages[1].col).toBe(42)

    code =
      '<body><a href="javascript:alert(1)">test1</a><a href=" JAVASCRIPT:alert(2)">test2</a></body>'
    messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(2)
    expect(messages[0].rule.id).toBe(ruleId)
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(9)
    expect(messages[0].type).toBe('warning')
    expect(messages[1].col).toBe(48)
  })

  it.each([
    ['<form action="javascript:alert(1)"></form>', 6],
    ['<button formaction="javascript:alert(1)">test</button>', 8],
    ['<input type="submit" formAction=" JAVASCRIPT:alert(1)">', 21],
    ['<svg><a xlink:href="javascript:alert(1)"></a></svg>', 8],
  ])('%s should result in an error', (code, col) => {
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(1)
    expect(messages[0].rule.id).toBe(ruleId)
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(col)
    expect(messages[0].type).toBe('warning')
  })

  it.each([
    '<form action="/javascript:alert(1)"></form>',
    '<button formaction="send.php?a=javascript:">test</button>',
    '<input name="action" value="javascript:alert(1)">',
    '<div data-action="javascript:alert(1)"></div>',
  ])('%s should not result in an error', (code) => {
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(0)
  })

  it.each([
    'onanimationend',
    'onbeforeunload',
    'oncontextmenu',
    'ondragstart',
    'oninput',
    'onMouseUp',
    'onpaste',
    'onplay',
    'onpointerdown',
    'onreset',
    'ontoggle',
    'ontouchstart',
    'ontransitionend',
    'onwheel',
  ])('Inline %s should result in an error', (name) => {
    const code = `<div ${name}="alert(1);"></div>`
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(1)
    expect(messages[0].rule.id).toBe(ruleId)
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(5)
  })

  it.each(['on', 'onconstructor', 'once', 'input', 'data-onclick'])(
    '%s should not result in an error',
    (name) => {
      const messages = HTMLHint.verify(`<div ${name}="a"></div>`, ruleOptions)
      expect(messages.length).toBe(0)
    }
  )
})
