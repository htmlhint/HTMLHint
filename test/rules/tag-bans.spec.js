const HTMLHint = require('../../dist/htmlhint.js').HTMLHint

const ruleId = 'tag-bans'

describe(`Rules: ${ruleId}`, () => {
  it('Banned opening and closing tags should result in errors', () => {
    const code = '<b>Bold</b><i>Italic</i><br>'
    const ruleOptions = { [ruleId]: ['b', 'br'] }
    const messages = HTMLHint.verify(code, ruleOptions)

    expect(messages.length).toBe(3)
    messages.forEach((msg) => expect(msg.rule.id).toBe(ruleId))
  })

  it('Tag matching should be case-insensitive', () => {
    const code = '<B>Bold</B>'
    const ruleOptions = { [ruleId]: ['b'] }
    const messages = HTMLHint.verify(code, ruleOptions)

    expect(messages.length).toBe(2)
    messages.forEach((msg) => expect(msg.rule.id).toBe(ruleId))
  })

  it('Tags not listed in the options should not result in errors', () => {
    const code = '<strong>Bold</strong><em>Italic</em>'
    const ruleOptions = { [ruleId]: ['b', 'br'] }
    const messages = HTMLHint.verify(code, ruleOptions)

    expect(messages.length).toBe(0)
  })
})
