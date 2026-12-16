const codepoints = require('./codepoints.json');

module.exports = {
  inputDir: './svg',
  outputDir: './.build/fonts',
  name: 'scholaricons',
  fontTypes: ['ttf', 'woff', 'woff2', 'eot', 'svg'],
  assetTypes: ['css', 'json'],
  fontsUrl: '../fonts',
  fontHeight: 512,
  descent: 64,
  prefix: 'ai',
  tag: 'i',
  codepoints,
  formatOptions: {
    svg: { fontName: 'ScholarIcons', fontId: 'ScholarIcons' },
  },
  templates: {
    css: './templates/css.hbs',
  },
  getIconId: ({ basename }) => basename,
};