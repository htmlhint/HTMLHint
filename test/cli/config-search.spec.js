const { spawnSync } = require('node:child_process')
const { join } = require('node:path')

const htmlhint = join(__dirname, '..', '..', 'bin', 'htmlhint')
const cwd = join(__dirname, 'fixtures', 'config-search', 'project')

test.each([
  ['relative directory', ['src'], ['h1-require', 'h1-require']],
  ['absolute directory', [join(cwd, 'src')], ['h1-require', 'h1-require']],
  ['recursive glob', ['src/**/*.html'], ['h1-require', 'h1-require']],
  ['single file', ['src/page.html'], ['h1-require']],
  [
    'nested directory',
    [join('src', 'nested', 'deep')],
    ['meta-description-require'],
  ],
  [
    'directory with its own config',
    ['src/nested'],
    ['meta-description-require'],
  ],
  [
    'explicit config',
    ['--config', '../.htmlhintrc', 'src'],
    ['meta-viewport-require', 'meta-viewport-require'],
  ],
])(
  'loads the correct configuration for a %s',
  (_description, args, ruleIds) => {
    const result = spawnSync(
      process.execPath,
      [htmlhint, '--format', 'json', ...args],
      {
        cwd,
        encoding: 'utf8',
        timeout: 10000,
      }
    )

    expect(result.error).toBeUndefined()
    expect(result.stderr).toBe('')
    expect(result.status).toBe(1)
    expect(
      JSON.parse(result.stdout).flatMap(({ messages }) =>
        messages.map(({ rule }) => rule.id)
      )
    ).toEqual(ruleIds)
  }
)
