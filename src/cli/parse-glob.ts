import { statSync } from 'fs'
import { hasMagic } from 'glob'
import isGlob = require('is-glob')

export function parseGlob(target: string): {
  base: string
  glob: string
  is: {
    glob: boolean
  }
  path: {
    basename: string
  }
} {
  const segments = target.split(/[/\\]/)
  const basename = segments.pop()!
  const firstGlob = segments.findIndex((segment, index) => {
    if (!hasMagic(segment, { magicalBraces: true })) return false

    // Keep real directories such as pages/[slug] in the literal search base.
    const directory = segments.slice(0, index + 1).join('/')
    return !statSync(directory, { throwIfNoEntry: false })?.isDirectory()
  })
  const directories = firstGlob === -1 ? segments : segments.slice(0, firstGlob)
  const base = directories.join('/')

  return {
    base: base || (target.startsWith('/') ? '/' : '.'),
    glob: target.slice(base.length).replace(/^[/\\]/, ''),
    is: {
      glob: firstGlob !== -1 || isGlob(target),
    },
    path: { basename },
  }
}
