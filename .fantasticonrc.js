const codepoints = require('./codepoints.json');

module.exports = {
  inputDir: './svg',
  outputDir: './fonts-new',
  name: 'academicons',
  fontTypes: ['ttf', 'woff', 'woff2', 'eot', 'svg'],
  assetTypes: ['css', 'json'],
  fontsUrl: '../fonts-new',
  fontHeight: 512,
  descent: 64,
  prefix: 'ai',
  tag: 'i',
  codepoints,
  formatOptions: {
    svg: { fontName: 'Academicons', fontId: 'Academicons' },
  },
  templates: {
    css: './templates/css.hbs',
  },
  getIconId: ({ basename }) => basename,
};