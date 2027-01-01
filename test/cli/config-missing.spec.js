const { spawnSync } = require('node:child_process')
const { join } = require('node:path')

const htmlhint = join(__dirname, '..', '..', 'bin', 'htmlhint')

test.each([[[]], [['--warn']], [['--format', 'json']]])(
  'fails when the file given to --config does not exist %p',
  (options) => {
    const result = spawnSync(
      process.execPath,
      [htmlhint, '--config', 'missing.json', ...options, 'stdin'],
      {
        cwd: __dirname,
        encoding: 'utf8',
        input: '<!DOCTYPE html><html><head><title>a</title></head></html>',
        timeout: 10000,
      }
    )

    expect(result.error).toBeUndefined()
    expect(result.stderr).toBe('Config file not found: missing.json\n')
    expect(result.stdout).toBe('')
    expect(result.status).toBe(1)
  }
)
