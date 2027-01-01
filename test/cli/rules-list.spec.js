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

test.each([
  ['tag-pair,tagpair', 'tagpair'],
  ['tag-pair:true,attr-lowercase:true', 'tag-pair:true, attr-lowercase:true'],
  ['constructor', 'constructor'],
])('fails when --rules %p names an unknown rule', (rules, unknown) => {
  const result = spawnSync(
    process.execPath,
    [htmlhint, '--warn', '--rules', rules, 'stdin'],
    { encoding: 'utf8', input: '<p></p>', timeout: 10000 }
  )

  expect(result.error).toBeUndefined()
  expect(result.stderr).toBe(`Unknown rule in --rules: ${unknown}\n`)
  expect(result.stdout).toBe('')
  expect(result.status).toBe(1)
})

test('ignores empty items in --rules', () => {
  const result = spawnSync(
    process.execPath,
    [htmlhint, '--rules', 'tag-pair,,attr-lowercase,', 'stdin'],
    { encoding: 'utf8', input: '<p></p>', timeout: 10000 }
  )

  expect(result.error).toBeUndefined()
  expect(result.stderr).toBe('')
  expect(result.status).toBe(0)
})

test.each([
  ['tag-pair=false,attr-lowercase', ['attr-lowercase']],
  ['tag-pair=true,attr-lowercase=false', ['tag-pair']],
  ['id-class-value="underline",tag-pair=false', ['id-class-value']],
])('parses the values of the rules in --rules %p', (rules, expected) => {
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
    JSON.parse(result.stdout)[0].messages.map(({ rule }) => rule.id)
  ).toEqual(expected)
})
