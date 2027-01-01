import HTMLParser from './htmlparser'
import Reporter from './reporter'
import * as HTMLRules from './rules'
import { Hint, Rule, Ruleset, DisabledRulesMap } from './types'

export interface FormatOptions {
  colors?: boolean
  indent?: number
}

class HTMLHintCore {
  public rules: { [id: string]: Rule } = {}
  public readonly defaultRuleset: Ruleset = {
    'alt-require': false,
    'attr-lowercase': true,
    'attr-no-duplication': true,
    'attr-no-unnecessary-whitespace': false,
    'attr-sorted': false,
    'attr-unsafe-chars': false,
    'attr-value-double-quotes': true,
    'attr-value-no-duplication': false,
    'attr-value-not-empty': false,
    'attr-value-single-quotes': false,
    'attr-whitespace': false,
    'button-type-require': false,
    'doctype-first': true,
    'doctype-html5': false,
    'empty-tag-not-self-closed': false,
    'entity-invalid': false,
    'form-method-require': false,
    'frame-title-require': false,
    'h1-require': false,
    'head-script-disabled': false,
    'href-abs-or-rel': false,
    'html-lang-require': false,
    'id-class-ad-disabled': false,
    'id-class-value': false,
    'id-unique': true,
    'inline-script-disabled': false,
    'inline-style-disabled': false,
    'input-requires-label': false,
    'link-rel-canonical-require': false,
    'main-require': false,
    'meta-charset-require': false,
    'meta-description-require': false,
    'meta-viewport-require': false,
    'script-disabled': false,
    'space-tab-mixed-disabled': false,
    'spec-char-escape': true,
    'src-not-empty': true,
    'style-disabled': false,
    'tag-no-obsolete': false,
    'tag-pair': true,
    'tag-self-close': false,
    'tagname-lowercase': true,
    'tagname-specialchars': false,
    'tags-check': false,
    'title-require': true,
  }

  public addRule(rule: Rule) {
    this.rules[rule.id] = rule
  }

  public verify(
    html: string,
    ruleset: Ruleset = this.defaultRuleset,
    filepath: string = ''
  ) {
    if (Object.keys(ruleset).length === 0) {
      ruleset = this.defaultRuleset
    }

    // Copy the ruleset so inline <!-- htmlhint --> rules don't leak into the
    // caller's ruleset (or the shared default ruleset) on later calls
    ruleset = { ...ruleset }

    // parse inline ruleset
    // The spaces around the rules are trimmed in code, as matching them here
    // makes the regular expression slow on long runs of spaces
    html = html.replace(
      /^\s*<!--\s*htmlhint\s([\s\S]*?)-->/i,
      (all, content: string) => {
        const strRuleset = content.trim()
        if (strRuleset === '' || /[\r\n]/.test(strRuleset)) {
          return all
        }

        // For example:
        // all is '<!-- htmlhint alt-require:true-->'
        // strRuleset is 'alt-require:true'
        strRuleset.replace(
          /(?:^|,)\s*([^:,]+)\s*(?:\:\s*([^,\s]+))?/g,
          (all, ruleId: string, value: string | undefined) => {
            // For example:
            // all is 'alt-require:true'
            // ruleId is 'alt-require'
            // value is 'true'

            ruleset[ruleId] =
              value !== undefined && value.length > 0
                ? parseInlineValue(value)
                : true

            return ''
          }
        )

        return ''
      }
    )

    // Parse disable/enable comments
    const disabledRulesMap = this.parseDisableComments(html)

    const parser = new HTMLParser()
    const reporter = new Reporter(html, ruleset, disabledRulesMap)

    const rules = this.rules
    let rule: Rule

    for (const id in ruleset) {
      rule = rules[id]
      if (rule !== undefined && ruleset[id] !== false) {
        rule.init(parser, reporter, ruleset[id])
      }
    }

    parser.parse(html, filepath)

    return reporter.messages
  }

  private parseDisableComments(html: string): DisabledRulesMap {
    const disabledRulesMap: DisabledRulesMap = {}
    const lines = html.split(/\r?\n/)
    // The spaces around the rules are trimmed in code, as matching them here
    // makes the regular expression slow on long runs of spaces
    const regComment =
      /<!--\s*htmlhint-(disable|enable)(-next-line)?(?:\s([^<>]*))?-->/gi

    // Find all disable/enable comments and their positions
    const comments: Array<{
      line: number
      command: string
      isNextLine: boolean
      rulesStr?: string
    }> = []

    let match: RegExpExecArray | null
    while ((match = regComment.exec(html)) !== null) {
      const rulesStr = match[3]?.trim()
      if (rulesStr && /[\r\n]/.test(rulesStr)) {
        // The rules must be on a single line
        continue
      }

      // Calculate line number from match position
      const beforeMatch = html.substring(0, match.index)
      const lineNumber = beforeMatch.split(/\r?\n/).length
      const command = match[1].toLowerCase()
      const isNextLine = match[2] !== undefined

      comments.push({
        line: lineNumber,
        command,
        isNextLine,
        rulesStr,
      })
    }

    // Process comments in order
    let currentDisabledRules: Set<string> | null = null
    let isAllDisabled = false

    const disableLine = (line: number) => {
      if (currentDisabledRules !== null || isAllDisabled) {
        if (!disabledRulesMap[line]) {
          disabledRulesMap[line] = {}
        }
        // Don't override if already set by next-line comment
        if (isAllDisabled && disabledRulesMap[line].all !== true) {
          disabledRulesMap[line].all = true
        } else if (currentDisabledRules) {
          if (!disabledRulesMap[line].rules) {
            disabledRulesMap[line].rules = new Set()
          }
          currentDisabledRules.forEach((r) =>
            disabledRulesMap[line].rules!.add(r)
          )
        }
      }
    }

    for (let i = 0; i < lines.length; i++) {
      const line = i + 1

      // Check the comments on this line
      const commentsOnLine = comments.filter((c) => c.line === line)
      for (const commentOnLine of commentsOnLine) {
        if (commentOnLine.command === 'disable') {
          if (commentOnLine.isNextLine) {
            // htmlhint-disable-next-line
            const nextLine = line + 1
            if (commentOnLine.rulesStr) {
              // Specific rules disabled
              const rules = commentOnLine.rulesStr
                .split(/\s+/)
                .filter((r) => r.length > 0)
              if (!disabledRulesMap[nextLine]) {
                disabledRulesMap[nextLine] = {}
              }
              if (!disabledRulesMap[nextLine].rules) {
                disabledRulesMap[nextLine].rules = new Set()
              }
              rules.forEach((r) => disabledRulesMap[nextLine].rules!.add(r))
            } else {
              // All rules disabled
              if (!disabledRulesMap[nextLine]) {
                disabledRulesMap[nextLine] = {}
              }
              disabledRulesMap[nextLine].all = true
            }
          } else {
            // htmlhint-disable
            if (commentOnLine.rulesStr) {
              // Specific rules disabled
              const rules = commentOnLine.rulesStr
                .split(/\s+/)
                .filter((r) => r.length > 0)
              // What earlier comments disabled stays disabled until re-enabled
              currentDisabledRules = new Set([
                ...(currentDisabledRules ?? []),
                ...rules,
              ])
            } else {
              // All rules disabled
              currentDisabledRules = null
              isAllDisabled = true
            }
            // A later comment on this line can enable the rules again
            disableLine(line)
          }
        } else if (commentOnLine.command === 'enable') {
          // htmlhint-enable
          currentDisabledRules = null
          isAllDisabled = false
        }
      }

      // Lines without a disable comment take the state carried over from above
      disableLine(line)
    }

    return disabledRulesMap
  }

  public format(arrMessages: Hint[], options: FormatOptions = {}) {
    const arrLogs: string[] = []
    const colors = {
      white: '',
      grey: '',
      red: '',
      reset: '',
    }

    if (options.colors) {
      colors.white = '\x1b[37m'
      colors.grey = '\x1b[90m'
      colors.red = '\x1b[31m'
      colors.reset = '\x1b[39m'
    }

    const indent = options.indent || 0

    arrMessages.forEach((hint) => {
      const leftWindow = 40
      const rightWindow = leftWindow + 20
      let evidence = hint.evidence
      const line = hint.line
      const col = hint.col
      const evidenceCount = evidence.length
      let leftCol = col > leftWindow + 1 ? col - leftWindow : 1
      let rightCol =
        evidence.length > col + rightWindow ? col + rightWindow : evidenceCount

      if (col < leftWindow + 1) {
        rightCol += leftWindow - col + 1
      }

      evidence = evidence.replace(/\t/g, ' ').substring(leftCol - 1, rightCol)

      // add ...
      if (leftCol > 1) {
        evidence = `...${evidence}`
        leftCol -= 3
      }
      if (rightCol < evidenceCount) {
        evidence += '...'
      }

      // show evidence
      arrLogs.push(
        `${colors.white + repeatStr(indent)}L${line} |${
          colors.grey
        }${evidence}${colors.reset}`
      )

      // show pointer & message
      let pointCol = col - leftCol
      // add double byte character
      // eslint-disable-next-line no-control-regex
      const match = evidence.substring(0, pointCol).match(/[^\u0000-\u00ff]/g)
      if (match !== null) {
        pointCol += match.length
      }

      arrLogs.push(
        `${
          colors.white +
          repeatStr(indent) +
          repeatStr(String(line).length + 3 + pointCol)
        }^ ${colors.red}${hint.message} (${hint.rule.id})${colors.reset}`
      )
    })

    return arrLogs
  }
}

// Inline values are JSON (true, false, "dash"), but strings can be unquoted
function parseInlineValue(value: string) {
  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}

// repeat string
function repeatStr(n: number, str?: string) {
  return new Array(n + 1).join(str || ' ')
}

export const HTMLHint = new HTMLHintCore()

Object.values(HTMLRules).forEach((rule) => {
  HTMLHint.addRule(rule)
})

export { HTMLRules, Reporter, HTMLParser }
