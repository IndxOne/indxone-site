module.exports = {
  plugins: {
    'postcss-import': {},
    autoprefixer: {},
    '@fullhuman/postcss-purgecss': {
      content: [
        './*.html',
        './js/**/*.js',
        './_includes/*.html',
        './merci/*.html',
        './accessibilite/*.html',
        './conseil/*.html',
        './studio/*.html',
        './collectivites/*.html',
        './projets/*.html',
        './produits/*.html',
        './votre-idee/*.html',
      ],
      safelist: {
        standard: [
          /^hljs-/,
          /^languages-/,
          /^language-/,
          /^reveal/,
          /^in/,
          /^active/,
          /^dark/,
          /^light/,
          /^data-theme/,
          'data-theme'
        ]
      }
    },
    cssnano: {
      preset: 'default'
    }
  }
};
