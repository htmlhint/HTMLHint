const { spawnSync } = require('node:child_process')
const { join } = require('node:path')

const htmlhint = join(__dirname, '..', '..', 'bin', 'htmlhint')
const cwd = join(__dirname, 'fixtures', 'ignore-targets')

test.each([
  ['src/nested/', 'src/**/*.html'],
  ['src/nested/**', 'src'],
  ['./src/nested/', 'src/page.html', 'src/nested/deep/page.html'],
  ['nested/**', 'src/**/*.html'],
  ['**/nested/**', 'src'],
  ['**/nested/deep/page\\.html', 'src'],
])('excludes only the nested page with --ignore %s', (ignore, ...targets) => {
  const result = spawnSync(
    process.execPath,
    [
      htmlhint,
      '--rules',
      'tag-pair',
      '--format',
      'json',
      ...targets,
      '--ignore',
      ignore,
    ],
    { cwd, encoding: 'utf8', timeout: 10000 }
  )

  expect(result.error).toBeUndefined()
  expect(result.stderr).toBe('')
  expect(result.status).toBe(1)
  expect(JSON.parse(result.stdout).map(({ file }) => file)).toEqual([
    join(cwd, 'src', 'page.html'),
  ])
})
