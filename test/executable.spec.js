const ChildProcess = require('child_process')
const { mkdtempSync, realpathSync, rmSync, writeFileSync } = require('fs')
const { tmpdir } = require('os')
const path = require('path')

describe('Executable', () => {
  it('should close stream before exit', (done) => {
    const c = ChildProcess.spawn('node', [
      path.resolve(__dirname, '../bin/htmlhint'),
      '--format',
      'json',
      path.resolve(__dirname, './html/executable.html'),
    ])
    let stdoutEnd = false
    let processEnd = false
    let isDone = 0

    function checkDone() {
      isDone++
      if (isDone == 2) {
        done()
      }
    }

    c.stdout.on('close', () => {
      stdoutEnd = true
      checkDone()
    })

    c.on('exit', () => {
      processEnd = true
      checkDone()
    })

    c.stdout.on('data', () => {
      expect(stdoutEnd || processEnd).toBe(false)
    })
  })
})

describe('Config', () => {
  it('should not display warning log message when it can parse config file', (done) => {
    ChildProcess.exec(
      [
        'node',
        path.resolve(__dirname, '../bin/htmlhint'),
        path.resolve(__dirname, './html/executable.html'),
        '--config',
        path.resolve(__dirname, './conf/valid-json.conf'),
      ].join(' '),
      (error, stdout) => {
        expect(stdout).toContain('Config loaded:')
        done()
      }
    )
  })

  it('should display warning log message when it can not parse config file', (done) => {
    ChildProcess.exec(
      [
        'node',
        path.resolve(__dirname, '../bin/htmlhint'),
        path.resolve(__dirname, './html/executable.html'),
        '--config',
        path.resolve(__dirname, './conf/invalid-json.conf'),
      ].join(' '),
      (error, stdout) => {
        expect(stdout).toContain('Config could not be parsed:')
        done()
      }
    )
  })
})

describe('Custom rules', () => {
  let directory

  beforeEach(() => {
    directory = realpathSync(mkdtempSync(path.join(tmpdir(), 'htmlhint-')))
    writeFileSync(path.join(directory, 'test.html'), '<p>Test</p>')
    writeFileSync(path.join(directory, 'broken.js'), 'module.exports = () => {')
  })

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
  })

  function runWithCustomRules(rulesdir, rule) {
    return ChildProcess.spawnSync(
      process.execPath,
      [
        path.resolve(__dirname, '../bin/htmlhint'),
        '--rulesdir',
        rulesdir,
        '--rules',
        rule,
        '--format',
        'json',
        'test.html',
      ],
      { cwd: directory, encoding: 'utf8' }
    )
  }

  it('should report a broken custom rule file on stderr', () => {
    const { error, status, stdout, stderr } = runWithCustomRules(
      'broken.js',
      'tag-pair'
    )

    expect(error).toBeUndefined()
    expect(status).toBe(0)
    expect(JSON.parse(stdout)).toEqual([])
    expect(stderr.trim().split('\n')).toEqual([
      expect.stringContaining(path.join(directory, 'broken.js')),
    ])
    expect(stderr).toContain('Unexpected end of input')
  })

  it('should lint with valid custom rules when other files fail to load or register', () => {
    writeFileSync(
      path.join(directory, 'throws.js'),
      'module.exports = () => { throw "registration failed" }'
    )
    writeFileSync(
      path.join(directory, 'valid.js'),
      `module.exports = (htmlhint) => {
        htmlhint.addRule({
          id: 'test-custom-rule',
          description: 'Report a custom finding',
          init(parser, reporter) {
            parser.addListener('tagstart', (event) => {
              reporter.error('Custom finding', event.line, event.col, this, event.raw)
            })
          },
        })
      }`
    )

    const { error, status, stdout, stderr } = runWithCustomRules(
      '.',
      'test-custom-rule'
    )

    expect(error).toBeUndefined()
    expect(status).toBe(1)
    expect(stderr.trim().split('\n')).toHaveLength(2)
    expect(stderr).toContain(path.join(directory, 'broken.js'))
    expect(stderr).toContain('Unexpected end of input')
    expect(stderr).toContain(path.join(directory, 'throws.js'))
    expect(stderr).toContain('registration failed')
    expect(JSON.parse(stdout)).toEqual([
      expect.objectContaining({
        messages: [expect.objectContaining({ message: 'Custom finding' })],
      }),
    ])
  })
})
