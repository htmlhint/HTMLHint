const { execFile } = require('node:child_process')
const { createServer } = require('node:http')
const { join } = require('node:path')

const htmlhint = join(__dirname, '..', '..', 'bin', 'htmlhint')
const cwd = join(__dirname, 'fixtures', 'filepath')

function reportedFilepaths(target) {
  const args = [htmlhint, '--rulesdir', 'rule.js', '--rules', 'report-filepath']
  return new Promise((resolve, reject) => {
    execFile(
      process.execPath,
      [...args, '--format', 'json', target],
      { cwd, timeout: 10000 },
      (error, stdout) => {
        // Exit code 1 is expected, as the rule always reports a hint
        if (error && error.code !== 1) {
          reject(error)
          return
        }
        resolve(
          JSON.parse(stdout).flatMap(({ messages }) =>
            messages.map(({ message }) => message)
          )
        )
      }
    )
  })
}

describe('CLI: filepath in the start event', () => {
  it('should be the absolute path of a file', async () => {
    expect(await reportedFilepaths('page.html')).toEqual([
      join(cwd, 'page.html'),
    ])
  })

  it('should be the URL of a remote page', async () => {
    const server = createServer((_, response) => response.end('<p></p>'))
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))

    try {
      const url = `http://127.0.0.1:${server.address().port}/page.html`
      expect(await reportedFilepaths(url)).toEqual([url])
    } finally {
      await new Promise((resolve) => server.close(resolve))
    }
  })
})
