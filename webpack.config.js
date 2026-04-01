const path = require('path');
const fs = require('fs');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');

module.exports = (env) => {
  const testDir = env.testDir;
  const outputFile = env.outputFile || 'bundle.js';

  if (!testDir) {
    throw new Error('Test directory is required! Use --env testDir=<path>');
  }

  console.log(`📂 Compiling variation from: ${testDir}`);

  return {
    mode: 'production',
    entry: path.resolve(testDir, 'code.js'),
    output: {
      filename: outputFile,
      path: path.resolve(testDir, '../../dist'),
    },
    optimization: {
      minimize: false,
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            ecma: 5, // Ensures compatibility with ES5
            compress: {
              drop_console: false, // Keep console logs if needed
            },
            output: {
              comments: false, // Remove comments for minified output
            },
          },
        }),
        new CssMinimizerPlugin()
      ],
    },
    module: {
      rules: [
        {
          test: /\.js$/, // Transpile all JS files
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: [
                ['@babel/preset-env', { targets: 'ie 11, chrome 40, firefox 30, safari 10' }],
              ],
            },
          },
        },
        {
          test: /\.scss$/,
          use: [
            MiniCssExtractPlugin.loader,
            'css-loader',
            'sass-loader',
          ],
        },
        {
          test: /\.html$/,
          use: ['html-loader']
        },
      ],
    },
    plugins: [
      {
        apply: (compiler) => {
          compiler.hooks.done.tap('InjectCSSAndJS', () => {
            const distDir = path.resolve(testDir, '../../dist');
            const jsFile = path.join(distDir, outputFile);
            const cssFile = path.join(testDir, 'style.scss');

            if (!fs.existsSync(jsFile)) return;
            let jsContent = fs.readFileSync(jsFile, 'utf-8');

            if (fs.existsSync(cssFile)) {
              const sass = require('sass');
              const cssContent = sass.compile(cssFile).css.replace(/`/g, '\\`');

              jsContent = `
              (function() {
                var style = document.createElement('style');
                style.textContent = \`${cssContent.replace(/`/g, '\\`')}\`; // Escape backticks
                document.head.appendChild(style);
              })();
              ${jsContent}
            `;
            
            }

            fs.writeFileSync(jsFile, jsContent, 'utf-8');
            console.log(`Final bundle ready: ${jsFile}`);
          });
        },
      },
      new MiniCssExtractPlugin({
        filename: outputFile.replace(/\.js$/, '.css'), // → code-min.css
      }),
    ],
  };
};
