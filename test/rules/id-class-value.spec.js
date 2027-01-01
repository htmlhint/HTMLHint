const HTMLHint = require('../../dist/htmlhint.js').HTMLHint

const ruleId = 'id-class-value'
const ruleOptionsUnderline = {}
const ruleOptionsDash = {}
const ruleOptionsHump = {}
const ruleOptionsReg = {}

ruleOptionsUnderline[ruleId] = 'underline'
ruleOptionsDash[ruleId] = 'dash'
ruleOptionsHump[ruleId] = 'hump'
ruleOptionsReg[ruleId] = {
  regId: /^_[a-z\d]+(-[a-z\d]+)*$/,
  message: 'Id and class value must meet regexp',
}

describe(`Rules: ${ruleId}`, () => {
  it('Id and class value be not lower case and split by underline should result in an error', () => {
    const code = '<div id="aaaBBB" class="ccc-ddd">'
    const messages = HTMLHint.verify(code, ruleOptionsUnderline)
    expect(messages.length).toBe(2)
    expect(messages[0].rule.id).toBe('id-class-value')
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(5)
    expect(messages[0].type).toBe('warning')
    expect(messages[1].rule.id).toBe('id-class-value')
    expect(messages[1].line).toBe(1)
    expect(messages[1].col).toBe(17)
    expect(messages[1].type).toBe('warning')
  })

  it('Id and class value be lower case and split by underline should not result in an error', () => {
    const code = '<div id="aaa_bbb" class="ccc_ddd">'
    const messages = HTMLHint.verify(code, ruleOptionsUnderline)
    expect(messages.length).toBe(0)
  })

  it('Id and class value be not lower case and split by dash should result in an error', () => {
    const code = '<div id="aaaBBB" class="ccc_ddd">'
    const messages = HTMLHint.verify(code, { 'id-class-value': 'dash' })
    expect(messages.length).toBe(2)
    expect(messages[0].rule.id).toBe('id-class-value')
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(5)
    expect(messages[1].rule.id).toBe('id-class-value')
    expect(messages[1].line).toBe(1)
    expect(messages[1].col).toBe(17)
  })

  it('Id and class value be lower case and split by dash should not result in an error', () => {
    const code = '<div id="aaa-bbb" class="ccc-ddd">'
    const messages = HTMLHint.verify(code, ruleOptionsDash)
    expect(messages.length).toBe(0)
  })

  it('Id and class value be not meet hump style should result in an error', () => {
    const code = '<div id="aaa_bb" class="ccc-ddd">'
    const messages = HTMLHint.verify(code, ruleOptionsHump)
    expect(messages.length).toBe(2)
    expect(messages[0].rule.id).toBe('id-class-value')
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(5)
    expect(messages[1].rule.id).toBe('id-class-value')
    expect(messages[1].line).toBe(1)
    expect(messages[1].col).toBe(17)
  })

  it('Id and class value be meet hump style should not result in an error', () => {
    const code = '<div id="aaaBbb" class="cccDdd">'
    const messages = HTMLHint.verify(code, ruleOptionsHump)
    expect(messages.length).toBe(0)
  })

  it.each([
    ['one lowercase letter', 'a', 0],
    ['digits and capital letters', 'a1B2CD', 0],
    ['a capital letter at the start', 'Abc', 1],
    ['a digit at the start', '1abc', 1],
  ])('Hump style value with %s', (_, value, count) => {
    const messages = HTMLHint.verify(`<div id="${value}">`, ruleOptionsHump)
    expect(messages.length).toBe(count)
  })

  it('Id with many capital letters should be checked for hump style in linear time', () => {
    const code = `<div id="a${'B'.repeat(31)}-c">`
    const start = Date.now()
    const messages = HTMLHint.verify(code, ruleOptionsHump)
    // Trying every way to split the letters takes more than 10 seconds
    expect(Date.now() - start).toBeLessThan(1000)
    expect(messages.length).toBe(1)
  })

  it('Id and class value be not meet regexp should result in an error', () => {
    const code = '<div id="aa-bb" class="ccc-ddd">'
    const messages = HTMLHint.verify(code, ruleOptionsReg)
    expect(messages.length).toBe(2)
    expect(messages[0].rule.id).toBe('id-class-value')
    expect(messages[0].line).toBe(1)
    expect(messages[0].col).toBe(5)
    expect(messages[1].rule.id).toBe('id-class-value')
    expect(messages[1].line).toBe(1)
    expect(messages[1].col).toBe(16)
  })

  it('Id and class value be meet regexp should not result in an error', () => {
    const code = '<div id="_aaa-bb" class="_ccc-ddd">'
    const messages = HTMLHint.verify(code, ruleOptionsReg)
    expect(messages.length).toBe(0)
  })
})
