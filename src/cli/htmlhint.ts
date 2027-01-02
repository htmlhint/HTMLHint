#!/usr/bin/env node

import { queue as asyncQueue, series as asyncSeries } from 'async'
import { Command } from 'commander'
import { existsSync, readFileSync, statSync, writeFileSync } from 'fs'
import { escape, globIterate, globSync } from 'glob'
import { dirname, isAbsolute, resolve, sep } from 'path'
import { Readable } from 'node:stream'
import { styleText } from 'node:util'
import { parseGlob } from './parse-glob'
// Native fetch is available in Node.js 18+
import stripJsonComments = require('strip-json-comments')
import type { HTMLHint as IHTMLHint } from '../core/core'
import type { Hint, Ruleset } from '../core/types'
import { Formatter } from './formatter'

const HTMLHint: typeof IHTMLHint = require('../htmlhint.js').HTMLHint
const formatter: Formatter = require('./formatter')

const pkg = require('../../package.json')

let hasFetchError = false

function map(val: string) {
  const objMap: { [name: string]: unknown } = {}
  val.split(',').forEach((item) => {
    // Allow spaces around the commas in a list of rules.
    const arrItem = item.trim().split(/\s*=\s*/)
    objMap[arrItem[0]] = arrItem[1] ? parseRuleValue(arrItem[1]) : true
  })
  return objMap
}

// Values are JSON (true, false), but strings can be unquoted, as in an inline
// <!-- htmlhint --> comment.
function parseRuleValue(value: string): unknown {
  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}

const program = new Command()
program.allowExcessArguments(true)

program.on('--help', () => {
  console.log('  Examples:')
  console.log('')
  console.log('    htmlhint')
  console.log('    htmlhint www')
  console.log('    htmlhint www/test.html')
  console.log('    htmlhint "www/**/*.xhtml"')
  console.log('    htmlhint "www/**/*.{htm,html}"')
  console.log('    htmlhint https://www.example.com/')
  console.log('    cat test.html | htmlhint stdin')
  console.log('    htmlhint --list')
  console.log('    htmlhint --init')
  console.log(
    '    htmlhint --rules tag-pair,id-class-value=underline test.html'
  )
  console.log('    htmlhint --config .htmlhintrc test.html')
  console.log('    htmlhint --ignore "**/build/**,**/test/**"')
  console.log('    htmlhint --rulesdir ./rules/')
  console.log('')
})

const arrSupportedFormatters = formatter.getSupported()

program
  .version(pkg.version)
  .usage('<file|folder|pattern|stdin|url ...> [options]')
  .option('-l, --list', 'show all of the rules available')
  .option('--init', 'create a new .htmlhintrc config file with default rules')
  .option('-c, --config <file>', 'custom configuration file')
  .option(
    '-r, --rules <ruleid, ruleid=value ...>',
    'set all of the rules available',
    map
  )
  .option(
    '-R, --rulesdir <file|folder>',
    'load custom rules from file or folder'
  )
  .option(
    `-f, --format <${arrSupportedFormatters.join('|')}>`,
    'output messages as custom format'
  )
  .option(
    '-i, --ignore <pattern, pattern ...>',
    'add pattern to exclude matches'
  )
  .option('--nocolor', 'disable color')
  .option('--warn', 'Warn only, exit with 0')
  .parse(process.argv)

const cliOptions = program.opts()

if (cliOptions.list) {
  listRules()
  process.exit(0)
}

if (cliOptions.init) {
  const success = initConfig()
  process.exit(success ? 0 : 1)
}

const arrTargets = program.args
if (arrTargets.length === 0) {
  arrTargets.push('./')
}

// init formatter
formatter.init(HTMLHint, {
  nocolor: cliOptions.nocolor,
})

const format = cliOptions.format || 'default'
if (format) {
  formatter.setFormat(format)
}

// Without this check, the default rules would be used instead.
if (cliOptions.config !== undefined && !existsSync(cliOptions.config)) {
  console.error('Config file not found: %s', cliOptions.config)
  process.exit(1)
}

hintTargets(arrTargets, {
  rulesdir: cliOptions.rulesdir,
  ruleset: cliOptions.rules,
  formatter: formatter,
  ignore: cliOptions.ignore,
})

// list all rules
function listRules() {
  const rules = HTMLHint.rules
  const ruleIds = Object.keys(rules).sort() // Sort rule IDs alphabetically

  console.log('     All rules:')
  console.log(' ==================================================')

  for (const id of ruleIds) {
    const rule = rules[id]
    console.log('     %s : %s', styleText('bold', rule.id), rule.description)
  }
}

// initialize config file
function initConfig(): boolean {
  const configPath = '.htmlhintrc'
  const defaultConfig = JSON.stringify(HTMLHint.defaultRuleset, null, 2)

  try {
    // Use 'wx' flag to create file only if it doesn't exist (atomic operation)
    writeFileSync(configPath, defaultConfig, { encoding: 'utf-8', flag: 'wx' })
    console.log(
      styleText('green', 'Created configuration file: %s'),
      configPath
    )
    console.log('')
    console.log('Configuration file contents:')
    console.log(styleText('gray', defaultConfig))
    return true
  } catch (error) {
    // Check if the error is because the file already exists
    if (error instanceof Error && 'code' in error && error.code === 'EEXIST') {
      console.log(
        styleText('yellow', 'Configuration file already exists: %s'),
        configPath
      )
      return true // File exists is a successful state - no error
    }

    console.log(
      styleText('red', 'Failed to create configuration file: %s'),
      error instanceof Error ? error.message : String(error)
    )
    return false
  }
}

function hintTargets(
  arrTargets: string[],
  options: {
    formatter: Formatter
    ruleset?: Ruleset
    rulesdir?: string
    ignore?: string
  }
) {
  let arrAllMessages: Array<{
    file: string
    messages: Hint[]
    time: number
  }> = []
  let allFileCount = 0
  let allHintFileCount = 0
  let allHintCount = 0
  const startTime = new Date().getTime()

  const formatter = options.formatter

  // load custom rules
  const rulesdir = options.rulesdir
  if (rulesdir) {
    loadCustomRules(rulesdir)
  }

  // Without this check, unknown rules would be skipped silently.
  const ruleIds = Object.keys(HTMLHint.rules)
  const unknownRules = Object.keys(options.ruleset ?? {}).filter(
    (id) => id && !ruleIds.includes(id)
  )
  if (unknownRules.length > 0) {
    console.error('Unknown rule in --rules: %s', unknownRules.join(', '))
    process.exit(1)
  }

  // start hint
  formatter.emit('start')

  const arrTasks: Array<(next: () => void) => void> = []
  arrTargets.forEach((target) => {
    arrTasks.push((next) => {
      hintAllFiles(target, options, (result) => {
        allFileCount += result.targetFileCount
        allHintFileCount += result.targetHintFileCount
        allHintCount += result.targetHintCount
        arrAllMessages = arrAllMessages.concat(result.arrTargetMessages)
        next()
      })
    })
  })

  asyncSeries(arrTasks, () => {
    // end hint
    const spendTime = new Date().getTime() - startTime
    formatter.emit('end', {
      arrAllMessages: arrAllMessages,
      allFileCount: allFileCount,
      allHintFileCount: allHintFileCount,
      allHintCount: allHintCount,
      time: spendTime,
    })
    const exitCode =
      !cliOptions.warn && (allHintCount > 0 || hasFetchError) ? 1 : 0
    // Writes to a pipe can be asynchronous, and exiting drops the pending
    // ones. This callback runs once everything before it is written.
    process.stdout.write('', () => process.exit(exitCode))
  })
}

// load custom rules
function loadCustomRules(rulesdir: string) {
  rulesdir = rulesdir.replace(/\\/g, '/')
  if (existsSync(rulesdir)) {
    if (statSync(rulesdir).isDirectory()) {
      rulesdir += /\/$/.test(rulesdir) ? '' : '/'
      rulesdir += '**/*.js'
      const arrFiles = globSync(rulesdir, {
        dot: false,
        nodir: true,
      })
      arrFiles.forEach((file: string) => {
        loadRule(file)
      })
    } else {
      loadRule(rulesdir)
    }
  }
}

// load rule
function loadRule(filepath: string) {
  filepath = resolve(filepath)
  try {
    const module = require(filepath)
    module(HTMLHint)
  } catch (error) {
    console.warn(
      'Warning: Could not load custom rule %s: %s',
      filepath,
      error instanceof Error ? error.message : String(error)
    )
  }
}

// hint all files
function hintAllFiles(
  target: string,
  options: {
    ignore?: string
    formatter: Formatter
    ruleset?: Ruleset
  },
  onFinished: (result: {
    targetFileCount: number
    targetHintFileCount: number
    targetHintCount: number
    arrTargetMessages: Array<{
      file: string
      messages: Hint[]
      time: number
    }>
  }) => void
) {
  const globInfo = getGlobInfo(target)
  // Allow spaces around the commas in a list of ignore patterns.
  globInfo.ignore = options.ignore
    ?.split(',')
    .map((pattern) => pattern.trim())
    .filter(Boolean)
    .join(',')

  const formatter = options.formatter

  // hint result
  let targetFileCount = 0
  let targetHintFileCount = 0
  let targetHintCount = 0
  const arrTargetMessages: Array<{
    file: string
    messages: Hint[]
    time: number
  }> = []

  // init ruleset
  let ruleset = options.ruleset
  if (ruleset === undefined) {
    ruleset = getConfig(cliOptions.config, globInfo.base, formatter)
  }

  // hint queue
  const hintQueue = asyncQueue<string>((filepath, next) => {
    const startTime = new Date().getTime()

    if (filepath === 'stdin') {
      hintStdin(ruleset, hintNext)
    } else if (/^https?:\/\//.test(filepath)) {
      hintUrl(filepath, ruleset, hintNext)
    } else {
      const messages = hintFile(filepath, ruleset)
      hintNext(messages)
    }

    // Without messages, the URL could not be fetched, so it was not scanned.
    function hintNext(messages?: Hint[]) {
      if (messages === undefined) {
        setImmediate(next)
        return
      }

      const spendTime = new Date().getTime() - startTime
      const hintCount = messages.length
      if (hintCount > 0) {
        formatter.emit('file', {
          file: filepath,
          messages: messages,
          time: spendTime,
        })
        arrTargetMessages.push({
          file: filepath,
          messages: messages,
          time: spendTime,
        })
        targetHintFileCount++
        targetHintCount += hintCount
      }
      targetFileCount++
      setImmediate(next)
    }
  }, 10)

  // start hint
  let isWalkDone = false
  let isHintDone = true
  hintQueue.drain(() => {
    isHintDone = true
    checkAllHinted()
  })

  function checkAllHinted() {
    if (isWalkDone && isHintDone) {
      onFinished({
        targetFileCount: targetFileCount,
        targetHintFileCount: targetHintFileCount,
        targetHintCount: targetHintCount,
        arrTargetMessages: arrTargetMessages,
      })
    }
  }

  if (target === 'stdin') {
    isWalkDone = true
    void hintQueue.push(target)
  } else if (/^https?:\/\//.test(target)) {
    isWalkDone = true
    void hintQueue.push(target)
  } else {
    walkPath(
      globInfo,
      (filepath) => {
        isHintDone = false
        void hintQueue.push(filepath)
      },
      () => {
        isWalkDone = true
        checkAllHinted()
      }
    )
  }
}

// split target to base & glob
function getGlobInfo(target: string): {
  base: string
  pattern: string
  ignore?: string
} {
  // fix windows sep
  target = target.replace(/\\/g, '/')

  const globInfo = parseGlob(target)
  // Prefer an existing directory even if its name looks like a glob (e.g. [slug]).
  const isDirectory = existsSync(target) && statSync(target).isDirectory()
  let base = resolve(isDirectory ? target : globInfo.base)

  base += /\/$/.test(base) ? '' : '/'

  let pattern = globInfo.glob
  const globPath = globInfo.path
  const defaultGlob = '*.{htm,html}'

  if (isDirectory) {
    pattern = `**/${defaultGlob}`
  } else if (globPath.basename === '') {
    pattern += globInfo.is.glob ? defaultGlob : `**/${defaultGlob}`
  }

  return {
    base: base,
    pattern: pattern,
  }
}

// search and load config
function getConfig(
  configPath: string | undefined,
  base: string,
  formatter: Formatter
): Ruleset | undefined {
  if (configPath === undefined && existsSync(base)) {
    // Normalize mixed separators before walking the parent directories.
    base = resolve(base)
    if (statSync(base).isDirectory() === false) {
      base = dirname(base)
    }

    while (true) {
      const tmpConfigFile = resolve(base, '.htmlhintrc')

      if (existsSync(tmpConfigFile)) {
        configPath = tmpConfigFile
        break
      }

      const parent = dirname(base)
      if (parent === base) {
        break
      }
      base = parent
    }
  }

  if (configPath !== undefined && existsSync(configPath)) {
    const config = readFileSync(configPath, 'utf-8')
    try {
      const ruleset: Ruleset = JSON.parse(stripJsonComments(config))
      formatter.emit('config', {
        ruleset: ruleset,
        configPath: configPath,
      })
      return ruleset
    } catch (e) {
      console.log(
        '   Config could not be parsed: %s',
        styleText('yellow', configPath)
      )
      console.log('')
    }
  }

  // Return undefined if no valid config is found
  return undefined
}

// walk path
function walkPath(
  globInfo: { base: string; pattern: string; ignore?: string },
  callback: (filepath: string) => void,
  onFinish: () => void
) {
  let base: string = globInfo.base
  const pattern = globInfo.pattern
  const ignore: string | undefined = globInfo.ignore
  const arrIgnores = ['**/node_modules/**']

  if (ignore) {
    const cwd = escape(process.cwd().split(sep).join('/'))
    ignore.split(',').forEach((pattern) => {
      // Backslashes escape glob characters, including on Windows.
      const glob = pattern.replace(/\/$/, '/**')
      arrIgnores.push(glob)

      // Match from the invocation directory as well as the target's glob base.
      if (!isAbsolute(glob)) {
        arrIgnores.push(`${cwd}/${glob}`)
      }
    })
  }

  const walk = Readable.from(
    globIterate(pattern, {
      cwd: base,
      dot: false,
      ignore: arrIgnores,
      nodir: true,
    })
  )

  walk.on('data', (file: string) => {
    base = base.replace(/^.\//, '')

    if (sep !== '/') {
      base = base.replace(/\//g, sep)
    }

    callback(base + file)
  })

  walk.on('end', () => {
    onFinish()
  })

  walk.on('error', () => {
    onFinish()
  })
}

// hint file
function hintFile(filepath: string, ruleset?: Ruleset) {
  let content = ''

  try {
    content = readFileSync(filepath, 'utf-8')
  } catch (e) {
    // ignore
  }

  return HTMLHint.verify(content, ruleset, filepath)
}

// hint stdin
function hintStdin(
  ruleset: Ruleset | undefined,
  callback: (messages: Hint[]) => void
) {
  process.stdin.setEncoding('utf8')

  const buffers: string[] = []

  process.stdin.on('data', (chunk: string) => {
    buffers.push(chunk)
  })

  process.stdin.on('end', () => {
    const content = buffers.join('')
    const messages = HTMLHint.verify(content, ruleset)
    callback(messages)
  })
}

// hint url
function hintUrl(
  url: string,
  ruleset: Ruleset | undefined,
  callback: (messages?: Hint[]) => void
) {
  const errorFn = (reason: string) => {
    hasFetchError = true
    // The reason can repeat the URL, so redact credentials in both. A password
    // can contain any character, so drop everything before the last "@".
    const redact = (text: string) => text.replace(/\/\/.*@/s, '//***@')
    console.error('Could not fetch %s: %s', redact(url), redact(reason))
    callback()
  }
  // Node's fetch only says "fetch failed"; the reason is in the cause.
  const rejectFn = (error: Error & { cause?: NodeJS.ErrnoException }) =>
    errorFn(error.cause?.message || error.cause?.code || error.message)

  fetch(url).then((response) => {
    if (response.ok) {
      response.text().then((body) => {
        const messages = HTMLHint.verify(body, ruleset, url)
        callback(messages)
      }, rejectFn)
    } else {
      errorFn(`HTTP ${response.status}`)
    }
  }, rejectFn)
}
