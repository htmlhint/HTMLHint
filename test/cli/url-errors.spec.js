const { execFile } = require('node:child_process')
const { createServer } = require('node:http')
const { join } = require('node:path')

const htmlhint = join(__dirname, '..', '..', 'bin', 'htmlhint')

function run(args) {
  return new Promise((resolve) => {
    execFile(
      process.execPath,
      [htmlhint, ...args],
      { timeout: 10000 },
      (error, stdout, stderr) =>
        resolve({ code: error ? error.code : 0, stdout, stderr })
    )
  })
}

describe('CLI: URL that cannot be fetched', () => {
  let server
  let base

  beforeAll(async () => {
    server = createServer((request, response) => {
      if (request.url === '/missing') {
        response.statusCode = 404
      } else if (request.url === '/page') {
        response.write('<!DOCTYPE html><title>Page</title>')
      } else {
        response.destroy()
        return
      }
      response.end()
    })
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    base = `http://127.0.0.1:${server.address().port}`
  })

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve))
  })

  it('should report the HTTP status and exit with 1', async () => {
    const { code, stderr } = await run([`${base}/missing`])
    expect(stderr).toContain(`Could not fetch ${base}/missing: HTTP 404`)
    expect(code).toBe(1)
  })

  it('should report why the connection failed and exit with 1', async () => {
    const { code, stderr } = await run([`${base}/dropped`])
    expect(stderr).toContain(`Could not fetch ${base}/dropped: `)
    expect(stderr).not.toContain('fetch failed')
    expect(code).toBe(1)
  })

  it('should not count the URL as scanned or skip the other targets', async () => {
    const { code, stdout } = await run([`${base}/missing`, `${base}/page`])
    expect(stdout).toContain('Scanned 1 files, no errors found')
    expect(code).toBe(1)
  })

  // The second URL is valid, but with "user" as the host and 123 as the port.
  it.each(['secret', '123/secret'])(
    'should not print credentials from the URL (%s)',
    async (password) => {
      const url = `${base}/page`.replace('//', `//user:${password}@`)
      const { code, stdout, stderr } = await run([url])
      expect(stderr).toContain('Could not fetch http://***@127.0.0.1:')
      expect(stdout + stderr).not.toContain('secret')
      expect(code).toBe(1)
    }
  )

  it('should exit with 0 under --warn and keep stdout machine readable', async () => {
    const { code, stdout } = await run([
      '--warn',
      '--format',
      'json',
      `${base}/missing`,
    ])
    expect(JSON.parse(stdout)).toEqual([])
    expect(code).toBe(0)
  })
})
