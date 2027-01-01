const { spawnSync } = require('node:child_process')
const { join } = require('node:path')

const htmlhint = join(__dirname, '..', '..', 'bin', 'htmlhint')
const cwd = join(__dirname, 'fixtures', 'glob-targets')
const nested = 'src/nested/deep/page.html'
const slug = 'pages/[slug]/index.html'
const id = 'posts/[id].html'

test.each([
  ['src/*/deep/*.html', nested],
  ['src/*/**/*.html', nested],
  ['src/{nested,other}/deep/*.html', nested],
  ['src/nes?ed/deep/page.html', nested],
  ['src/nest[ae]d/deep/*.html', nested],
  ['pages/*/index.html', slug],
  ['pages/[slug]', slug],
  ['pages/[slug]/index.html', slug],
  ['pages/[slug]/*.html', slug],
  ['posts/[id].html', id],
])('lints the expected file for %s', (pattern, expected) => {
  const result = spawnSync(
    process.execPath,
    [htmlhint, '--format', 'json', pattern],
    { cwd, encoding: 'utf8', timeout: 10000 }
  )

  expect(result.error).toBeUndefined()
  expect(result.stderr).toBe('')
  expect(result.status).toBe(1)
  const reports = JSON.parse(result.stdout)
  expect(reports).toHaveLength(1)
  expect(reports[0].file).toBe(join(cwd, expected))
  expect(reports[0].messages.map(({ rule }) => rule.id)).toEqual(['h1-require'])
})

test('finishes without reports when no file matches', () => {
  const result = spawnSync(
    process.execPath,
    [htmlhint, '--format', 'json', 'src/*.html'],
    { cwd, encoding: 'utf8', timeout: 10000 }
  )

  expect(result.error).toBeUndefined()
  expect(result.stderr).toBe('')
  expect(result.status).toBe(0)
  expect(JSON.parse(result.stdout)).toEqual([])
})
