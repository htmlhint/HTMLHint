import { HTMLParser, Reporter } from './core'

export interface Rule {
  id: string
  description: string
  link?: string
  init(parser: HTMLParser, reporter: Reporter, options: unknown): void
}

export interface Ruleset {
  'alt-require'?: boolean
  'attr-lowercase'?: boolean | Array<string | RegExp>
  'attr-no-duplication'?: boolean
  'attr-no-unnecessary-whitespace'?: boolean
  'attr-sorted'?: boolean
  'attr-unsafe-chars'?: boolean
  'attr-value-double-quotes'?: boolean
  'attr-value-not-empty'?: boolean
  'attr-value-single-quotes'?: boolean
  'attr-value-no-duplication'?: boolean
  'attr-whitespace'?: boolean
  'doctype-first'?: boolean
  'doctype-html5'?: boolean
  'empty-tag-not-self-closed'?: boolean
  'entity-invalid'?: boolean
  'form-method-require'?: boolean
  'head-script-disabled'?: boolean | 'allow-non-blocking'
  'href-abs-or-rel'?: false | 'abs' | 'rel'
  'id-class-ad-disabled'?: boolean
  'id-class-value'?:
    false | 'underline' | 'dash' | 'hump' | { regId: RegExp; message: string }
  'id-unique'?: boolean
  'inline-script-disabled'?: boolean
  'inline-style-disabled'?: boolean
  'input-requires-label'?: boolean
  'link-rel-canonical-require'?: boolean
  'main-require'?: boolean
  'mixed-content-disabled'?: boolean
  'script-disabled'?: boolean
  'space-tab-mixed-disabled'?:
    | boolean
    | 'space'
    | 'space1'
    | 'space2'
    | 'space3'
    | 'space4'
    | 'space5'
    | 'space6'
    | 'space7'
    | 'space8'
    | 'tab'
  'spec-char-escape'?: boolean
  'src-not-empty'?: boolean
  'style-disabled'?: boolean
  'tag-no-obsolete'?: boolean
  'tag-pair'?: boolean | string[]
  'tag-self-close'?: boolean
  'tagname-lowercase'?: boolean | Array<string | RegExp>
  'tagname-specialchars'?: boolean
  'tags-check'?: false | { [tagName: string]: Record<string, unknown> }
  'title-require'?: boolean
  // There may be other unknown rules
  [ruleId: string]: unknown
}

export const enum ReportType {
  error = 'error',
  warning = 'warning',
  info = 'info',
}

export interface Hint {
  type: ReportType
  message: string
  raw: string
  evidence: string
  line: number
  col: number
  rule: Rule
}

export interface DisabledRulesMap {
  [line: number]: {
    all?: boolean
    rules?: Set<string>
  }
}
