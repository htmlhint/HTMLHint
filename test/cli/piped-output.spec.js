const { spawnSync } = require('node:child_process')
const { join } = require('node:path')

const htmlhint = join(__dirname, '..', '..', 'bin', 'htmlhint')

// Pipes are written asynchronously on some platforms, such as macOS, where
// anything over the size of the pipe buffer used to be lost.
it('writes all of a large report to a pipe', () => {
  const count = 2000
  const result = spawnSync(
    process.execPath,
    [htmlhint, '--format', 'json', '--rules', 'attr-lowercase', 'stdin'],
    {
      encoding: 'utf8',
      input: '<div CLASS="a"></div>\n'.repeat(count),
      maxBuffer: 10 * 1024 * 1024,
      timeout: 10000,
    }
  )

  expect(result.error).toBeUndefined()
  expect(result.stderr).toBe('')
  expect(result.status).toBe(1)
  expect(JSON.parse(result.stdout)[0].messages.length).toBe(count)
})
