module.exports = (HTMLHint) => {
  HTMLHint.addRule({
    id: 'report-filepath',
    description: 'Reports the filepath of the start event',
    init(parser, reporter) {
      parser.addListener('start', (event) => {
        reporter.warn(event.filepath, event.line, event.col, this, '')
      })
    },
  })
}
