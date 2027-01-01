const { spawnSync } = require('node:child_process')
const { join, relative } = require('node:path')

const htmlhint = join(__dirname, '..', '..', 'bin', 'htmlhint')
const cwd = join(__dirname, 'fixtures', 'ignore-list')

test.each([
  ['one/**,two/**'],
  ['one/**, two/**'],
  [' one/** ,  two/** '],
  ['one/**,,two/**,'],
])('ignores every pattern in --ignore %p', (ignore) => {
  const result = spawnSync(
    process.execPath,
    [htmlhint, '--format', 'json', '.', '--ignore', ignore],
    { cwd, encoding: 'utf8', timeout: 10000 }
  )

  expect(result.error).toBeUndefined()
  expect(result.stderr).toBe('')
  expect(result.status).toBe(1)
  expect(
    JSON.parse(result.stdout).map(({ file }) => relative(cwd, file))
  ).toEqual([join('three', 'page.html')])
})
