const HTMLHint = require('../../dist/htmlhint.js').HTMLHint

const ruleId = 'mixed-content-disabled'
const ruleOptions = {}

ruleOptions[ruleId] = true

describe(`Rules: ${ruleId}`, () => {
  it.each([
    '<audio src="http://example.com/a.mp3"></audio>',
    '<embed src="http://example.com/a.swf">',
    '<frame src="http://example.com/">',
    '<iframe src="http://example.com/"></iframe>',
    '<svg><image href="http://example.com/a.png" /></svg>',
    '<svg><image xlink:href="http://example.com/a.png" /></svg>',
    '<link rel="preload" as="image" imagesrcset="a.png 1x, http://example.com/b.png 2x">',
    '<img src="http://example.com/a.png">',
    '<img data-src="http://example.com/a.png">',
    '<input type="image" src="http://example.com/a.png">',
    '<object data="http://example.com/a.pdf"></object>',
    '<script src="http://example.com/a.js"></script>',
    '<source src="http://example.com/a.mp4">',
    '<track src="http://example.com/a.vtt">',
    '<video src="http://example.com/a.mp4"></video>',
    '<video poster="http://example.com/a.png"></video>',
    '<link rel="stylesheet" href="http://example.com/a.css">',
    '<link href="http://example.com/a.png" rel="shortcut ICON">',
    '<IMG SRC="HTTP://EXAMPLE.COM/A.PNG">',
    '<img src=" http://example.com/a.png">',
    '<img src="http://localhost.example.com/a.png">',
    '<img src="http://localhost:80@example.com/a.png">',
    '<img src="http://127.0.0.1.example.com/a.png">',
    '<img src="http://{{ host }}/a.png">',
  ])('%s should result in an error', (code) => {
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(1)
    expect(messages[0].type).toBe('error')
    expect(messages[0].rule.id).toBe(ruleId)
  })

  it.each([
    '<img src="https://example.com/a.png">',
    '<img src="//example.com/a.png">',
    '<img src="a.png" alt="http://example.com/">',
    '<img src>',
    '<img src="https://example.com/?url=http://example.com/a.png">',
    '<a href="http://example.com/">Example</a>',
    '<link rel="canonical" href="http://example.com/">',
    '<link href="http://example.com/a.css">',
    '<input type="text" src="http://example.com/a.png">',
    '<link rel="preload" as="script" href="a.js" imagesrcset="http://example.com/a.png">',
    '<form action="http://example.com/"></form>',
    '<constructor src="http://example.com/"></constructor>',
    '<script src="http://localhost:3000/a.js"></script>',
    '<script src="http://app.localhost/a.js"></script>',
    '<script src="http://localhost./a.js"></script>',
    '<img src="http://127.0.0.1/a.png">',
    '<img src="http://127.1/a.png">',
    '<img src="http://[::1]:8080/a.png">',
  ])('%s should not result in an error', (code) => {
    expect(HTMLHint.verify(code, ruleOptions)).toEqual([])
  })

  it.each([
    'http://example.com/a.png',
    'http://example.com/a.png 1x, b.png 2x',
    'a.png 1x, http://example.com/b.png 2x',
    'a.png 1x,http://example.com/b.png 2x',
    'a.png, http://example.com/b.png 2x',
    'a.png 100w,\n  http://example.com/b.png 200w',
  ])('srcset="%s" should result in an error', (srcset) => {
    const code = `<img srcset="${srcset}"><source srcset="${srcset}">`
    expect(HTMLHint.verify(code, ruleOptions).length).toBe(2)
  })

  it.each([
    '',
    'a.png 1x, https://example.com/b.png 2x',
    'https://example.com/fit,http://example.com/a.png 1x',
    'http://localhost:3000, https://example.com/a.png 2x',
  ])('srcset="%s" should not result in an error', (srcset) => {
    const code = `<img srcset="${srcset}">`
    expect(HTMLHint.verify(code, ruleOptions)).toEqual([])
  })

  it('should report the attribute position', () => {
    const code = '<p>\n<img alt="" src="http://example.com/a.png"></p>'
    const messages = HTMLHint.verify(code, ruleOptions)
    expect(messages.length).toBe(1)
    expect(messages[0].line).toBe(2)
    expect(messages[0].col).toBe(12)
    expect(messages[0].message).toBe(
      'The attribute [ src ] of the tag [ img ] must not load a resource over insecure HTTP.'
    )
  })

  it('should be disabled by default', () => {
    const code =
      '<!DOCTYPE html><html><head><title>a</title></head><body><img src="http://example.com/a.png"></body></html>'
    expect(HTMLHint.verify(code)).toEqual([])
  })
})
