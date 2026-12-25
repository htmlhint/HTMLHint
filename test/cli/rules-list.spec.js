const { spawnSync } = require('node:child_process')
const { join } = require('node:path')

const htmlhint = join(__dirname, '..', '..', 'bin', 'htmlhint')

test.each([
  ['tag-pair,id-class-value=underline,attr-lowercase'],
  ['tag-pair, id-class-value=underline, attr-lowercase'],
  [' tag-pair ,  id-class-value = underline , attr-lowercase '],
])('applies every rule in --rules %p', (rules) => {
  const result = spawnSync(
    process.execPath,
    [htmlhint, '--format', 'json', '--rules', rules, 'stdin'],
    {
      encoding: 'utf8',
      input: '<div id="fooBar" CLASS="a"><p></div>',
      timeout: 10000,
    }
  )

  expect(result.error).toBeUndefined()
  expect(result.stderr).toBe('')
  expect(result.status).toBe(1)
  expect(
    JSON.parse(result.stdout)[0]
      .messages.map(({ rule }) => rule.id)
      .sort()
  ).toEqual(['attr-lowercase', 'id-class-value', 'tag-pair'])
})
