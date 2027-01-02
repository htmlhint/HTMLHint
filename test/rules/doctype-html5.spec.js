const HTMLHint = require('../../dist/htmlhint.js').HTMLHint

const ruleId = 'doctype-html5'
const ruleOptions = {}

ruleOptions[ruleId] = true

describe(`Rules: ${ruleId}`, () => {
  it('Doctype not html5 should result in an error', () => {
    const code =
      '<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01//EN" "https://www.w3.org/TR/html4/strict.dtd"><html></html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(1)
    expect(messages[0].rule.id).toBe(ruleId)
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(1)
    expect(messages[0].type).toBe('warning')
  })

  it('Doctype html5 should not result in an error', () => {
    const code = '<!DOCTYPE HTML><html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(0)
  })

  it.each([
    '<!DOCTYPE html >',
    '<!DOCTYPE  html>',
    '<!DOCTYPE\r\n\thtml\r\n>',
    '<!DOCTYPE html SYSTEM "about:legacy-compat">',
    "<!doctype html\nsystem\t'about:legacy-compat' >",
  ])('Valid doctype %j should not result in an error', (doctype) => {
    const messages = HTMLHint.verify(`${doctype}<html></html>`, ruleOptions)
    expect(messages.length).toBe(0)
  })

  it.each([
    '<!DOCTYPEhtml>',
    '<!DOCTYPE\u00a0html>',
    '<!DOCTYPE html5>',
    '<!DOCTYPE html SYSTEM>',
    '<!DOCTYPE html SYSTEM "about:legacy-compat\'>',
    '<!DOCTYPE html PUBLIC "about:legacy-compat">',
  ])('Invalid doctype %j should result in an error', (doctype) => {
    const messages = HTMLHint.verify(`${doctype}<html></html>`, ruleOptions)
    expect(messages.length).toBe(1)
    expect(messages[0].rule.id).toBe(ruleId)
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(1)
  })

  it('Non-doctype declarations after the first tag should not result in an error', () => {
    const code = '<!DOCTYPE html><html><![CDATA[ x ]]></html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(0)
  })
})
