const ChildProcess = require('child_process')
const fs = require('fs')
const http = require('http')
const path = require('path')
const os = require('os')

// The formatter also writes htmlhint.sarif to the working directory
function getFileUris(target, files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'htmlhint-sarif-'))
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true })
    fs.writeFileSync(path.join(dir, name), content)
  }

  return new Promise((resolve, reject) => {
    ChildProcess.execFile(
      process.execPath,
      [
        path.resolve(__dirname, '../../../bin/htmlhint'),
        target,
        '--format',
        'sarif',
        '--rules',
        'tag-pair',
      ],
      { cwd: dir },
      (error, stdout) => {
        fs.rmSync(dir, { recursive: true, force: true })
        try {
          const run = JSON.parse(stdout).runs[0]
          resolve({
            artifacts: run.artifacts.map(({ location }) => location.uri),
            results: run.results.map(
              ({ locations }) =>
                locations[0].physicalLocation.artifactLocation.uri
            ),
          })
        } catch {
          reject(error)
        }
      }
    )
  })
}

describe('CLI', () => {
  describe('Formatter: sarif', () => {
    it('should have stdout output with formatter sarif', (done) => {
      const expectedFileContent = fs
        .readFileSync(path.resolve(__dirname, 'sarif.sarif'), 'utf8')
        .replace(/\{\{path\}\}/g, 'test/cli/formatters/example.html')

      const expected = JSON.parse(expectedFileContent)

      var child = ChildProcess.spawn('node', [
        path.resolve(__dirname, '../../../bin/htmlhint'),
        path.resolve(__dirname, 'example.html'),
        '--format',
        'sarif',
      ])

      child.stdout.on('data', function (stdout) {
        expect(stdout).not.toBe('')

        if (os.platform() !== 'darwin') {
          const jsonStdout = JSON.parse(stdout)
          expect(typeof jsonStdout).toBe('object')
          expect(
            jsonStdout['runs'][0]['artifacts'][0]['location']['uri']
          ).toContain('example.html')

          const stdoutResults = jsonStdout['runs'][0]['results']
          const stdoutRules = jsonStdout['runs'][0]['tool']['driver']['rules']

          expect(stdoutResults).toBeInstanceOf(Array)
          expect(stdoutResults.length).toBe(
            expected['runs'][0]['results'].length
          )

          expect(stdoutRules).toBeInstanceOf(Array)
          expect(stdoutRules.length).toBe(
            expected['runs'][0]['tool']['driver']['rules'].length
          )

          for (let i = 0; i < stdoutResults.length; i++) {
            expect(stdoutResults[i]).toEqual(expected['runs'][0]['results'][i])
          }

          for (let i = 0; i < stdoutRules.length; i++) {
            expect(stdoutRules[i]).toEqual(
              expected['runs'][0]['tool']['driver']['rules'][i]
            )
          }
        }
      })

      child.stderr.on('data', function (stderr) {
        expect(stderr).toBe('')
      })

      child.on('close', function (code) {
        expect(code).toBe(1)

        // Check if htmlhint.sarif file was created
        const sarifFilePath = path.resolve(process.cwd(), 'htmlhint.sarif')
        expect(fs.existsSync(sarifFilePath)).toBe(true)

        // Verify the file content matches the stdout
        const fileContent = fs.readFileSync(sarifFilePath, 'utf8')
        const fileJson = JSON.parse(fileContent)

        if (os.platform() !== 'darwin') {
          expect(typeof fileJson).toBe('object')
          expect(
            fileJson['runs'][0]['artifacts'][0]['location']['uri']
          ).toContain('example.html')

          const fileResults = fileJson['runs'][0]['results']
          const fileRules = fileJson['runs'][0]['tool']['driver']['rules']

          expect(fileResults).toBeInstanceOf(Array)
          expect(fileResults.length).toBe(expected['runs'][0]['results'].length)

          expect(fileRules).toBeInstanceOf(Array)
          expect(fileRules.length).toBe(
            expected['runs'][0]['tool']['driver']['rules'].length
          )

          for (let i = 0; i < fileResults.length; i++) {
            expect(fileResults[i]).toEqual(expected['runs'][0]['results'][i])
          }

          for (let i = 0; i < fileRules.length; i++) {
            expect(fileRules[i]).toEqual(
              expected['runs'][0]['tool']['driver']['rules'][i]
            )
          }
        }

        // Clean up the created file
        if (fs.existsSync(sarifFilePath)) {
          fs.unlinkSync(sarifFilePath)
        }

        done()
      })
    })

    it('should percent-encode file names in URIs', async () => {
      const uris = await getFileUris('.', {
        'my pages/50% off#1.html': '<div>',
      })

      expect(uris).toEqual({
        artifacts: ['my%20pages/50%25%20off%231.html'],
        results: ['my%20pages/50%25%20off%231.html'],
      })
    })

    it('should keep the URL of a page that was fetched', async () => {
      const server = http.createServer((req, res) => res.end('<div>'))
      await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))

      try {
        const url = `http://127.0.0.1:${server.address().port}/index.html?a=1`
        const uris = await getFileUris(url)

        expect(uris).toEqual({ artifacts: [url], results: [url] })
      } finally {
        server.close()
      }
    })
  })
})
