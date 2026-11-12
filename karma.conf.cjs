/* Configuración de pruebas unitarias: Jasmine + Karma + webpack.
   Se usa webpack + Babel para compilar JSX/ESM y babel-plugin-istanbul
   para medir cobertura sobre src/. */

const fs = require('fs');
const path = require('path');

/* Karma necesita un navegador Chromium. Busca Chrome y, si no existe,
   usa Microsoft Edge (también basado en Chromium). */
const candidatos = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

if (!process.env.CHROME_BIN) {
  const navegador = candidatos.find((ruta) => ruta && fs.existsSync(ruta));
  if (navegador) process.env.CHROME_BIN = navegador;
}

module.exports = function configurar(config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', 'webpack'],

    files: [{ pattern: 'tests/index.js', watched: false }],
    preprocessors: { 'tests/index.js': ['webpack'] },

    webpack: {
      mode: 'development',
      devtool: 'inline-source-map',
      module: {
        rules: [
          {
            test: /\.[jt]sx?$/,
            exclude: /node_modules/,
            use: {
              loader: 'babel-loader',
              options: {
                presets: [
                  ['@babel/preset-env', { targets: { chrome: '110' } }],
                  ['@babel/preset-react', { runtime: 'automatic' }],
                ],
                plugins: [
                  [
                    'babel-plugin-istanbul',
                    {
                      include: ['src/**/*.js', 'src/**/*.jsx'],
                      exclude: ['tests/**', 'node_modules/**'],
                    },
                  ],
                ],
              },
            },
          },
        ],
      },
      resolve: { extensions: ['.js', '.jsx'] },
    },

    webpackMiddleware: { stats: 'errors-warnings' },

    reporters: ['progress', 'coverage'],
    coverageReporter: {
      dir: 'coverage',
      subdir: '.',
      reporters: [
        { type: 'text-summary' },
        { type: 'html' },
        { type: 'lcovonly', file: 'lcov.info' },
      ],
      check: {
        global: {
          statements: 70,
          branches: 50,
          functions: 75,
          lines: 75,
        },
      },
    },

    browsers: ['ChromiumHeadless'],
    customLaunchers: {
      ChromiumHeadless: {
        base: 'ChromeHeadless',
        flags: [
          '--no-sandbox',
          '--disable-gpu',
          '--disable-dev-shm-usage',
          '--disable-software-rasterizer',
        ],
      },
    },

    singleRun: true,
    autoWatch: false,
    client: { jasmine: { random: false } },
    browserNoActivityTimeout: 120000,
    captureTimeout: 120000,
    concurrency: 1,
  });
};
