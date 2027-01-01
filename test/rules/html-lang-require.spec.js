const HTMLHint = require('../../dist/htmlhint.js').HTMLHint

const ruleId = 'html-lang-require'
const ruleOptions = {}

ruleOptions[ruleId] = true

describe(`Rules: ${ruleId}`, () => {
  it('All the rest(non HTML) tags should not result in an error', () => {
    const code = '<html lang="en-EN"><body><p></p></body></html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(0)
  })
  it('HTML tag have no a lang attribute should result in an error', () => {
    const code = '<html></html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(1)
  })
  it('HTML tag have an empty lang attribute should result in an error', () => {
    const code = '<html lang=""></html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(1)
  })
  it('HTML tag have an invalid lang attribute should result in an error', () => {
    const code = '<html lang="-"></html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(1)
  })
  it('HTML tag have an non empty and valid(en-EN) lang attribute should not result in an error', () => {
    const code = '<html lang="en-EN"></html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(0)
  })
  it('HTML tag have an non empty and valid(en) lang attribute should not result in an error', () => {
    const code = '<html lang="en"></html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(0)
  })
  it.each(['X-acme', 'en-X-lab', 'I-KLINGON', 'EN-gb-OED'])(
    'accepts the case-insensitive BCP 47 language tag %s',
    (lang) => {
      const messages = HTMLHint.verify(
        `<html lang="${lang}"></html>`,
        ruleOptions
      )
      expect(messages).toHaveLength(0)
    }
  )
  it.each(['X-', 'en-X-', 'I-UNKNOWN', 'en--GB', 'X-\u212a'])(
    'still warns for the malformed language tag %s',
    (lang) => {
      const messages = HTMLHint.verify(
        `<html lang="${lang}"></html>`,
        ruleOptions
      )
      expect(messages).toHaveLength(1)
    }
  )
  it('HTML tag with a lang value containing invalid characters should result in an error', () => {
    const code = '<html lang="en_US"></html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(1)
  })
  it('HTML tag with a lang value ending in a newline should result in an error', () => {
    const code = '<html lang="en\n"></html>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(1)
  })
})
