const { execFileSync } = require('node:child_process')
const { join } = require('node:path')

test('the public types allow disabling rules that take options', () => {
  execFileSync(
    process.execPath,
    [
      require.resolve('typescript/bin/tsc'),
      '--ignoreConfig',
      '--noEmit',
      '--strict',
      '--skipLibCheck',
      '--module',
      'node16',
      join(__dirname, 'disabled-rules.mts'),
    ],
    { stdio: 'inherit' }
  )
})
