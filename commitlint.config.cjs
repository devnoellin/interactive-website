const ALLOWED_TYPES = ['Feature', 'Fix', 'Docs', 'Test', 'Chore']

module.exports = {
  parserPreset: {
    parserOpts: {
      headerPattern: /^\[([A-Za-z]+)\]\s+(.+)$/,
      headerCorrespondence: ['type', 'subject'],
    },
  },
  rules: {
    'type-enum': [2, 'always', ALLOWED_TYPES],
    'type-empty': [2, 'never'],
    'subject-empty': [2, 'never'],
    'header-max-length': [2, 'always', 40],
  },
}
