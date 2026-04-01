#!/usr/bin/env node
const path = require('path');
const { spawn, execSync } = require('child_process');
const fs = require('fs');

const args = process.argv.slice(2);
const command = args[0];
const testLabel = args[1];

if (command === 'generate') {
  console.log(`Starting test generation...`);

  const plopfilePath = path.resolve(__dirname, 'plopfile.js'); 
  console.log(plopfilePath)

  const plop = spawn('npx', ['plop', 'ads-test', '--plopfile', plopfilePath], {
    stdio: 'inherit',
    shell: true,
  });

  plop.on('error', (error) => {
    console.error(`Error: ${error.message}`);
  });

  plop.on('close', (code) => {
    if (code !== 0) {
      console.error(`Plop process exited with code ${code}`);
    } else {
      console.log(`Test successfully generated!`);
    }
  });
}
 else if (command === 'watch') {
  if (!testLabel) {
    console.error('Please specify a test label (e.g., ads watch ads-12)');
    process.exit(1);
  }

  const testFolderPath = path.resolve(process.cwd(), testLabel);
  const distPath = path.join(testFolderPath, 'dist');

  if (!fs.existsSync(testFolderPath)) {
    console.error(`Test folder not found: ${testFolderPath}`);
    process.exit(1);
  }

  console.log(`Building test: ${testLabel}...`);

  // Ensure `dist/` folder exists
  if (!fs.existsSync(distPath)) {
    fs.mkdirSync(distPath);
  }

  // Dynamically find all variation folders (v0-control, v1, etc.)
  const variations = fs.readdirSync(testFolderPath).filter(folder => {
    return fs.existsSync(path.join(testFolderPath, folder, 'src', 'code.js'));
  });

  if (variations.length === 0) {
    console.error('No valid variations found in the test folder.');
    process.exit(1);
  }

  variations.forEach((variation) => {
    const variationPath = path.join(testFolderPath, variation, 'src');
    console.log(`Compiling ${variation}...`);

    const webpackPath = path.join(__dirname, 'node_modules', '.bin', 'webpack');
    
    const result = spawn(
      webpackPath,
      [
        '--config',
        path.join(__dirname, 'webpack.config.js'),
        '--watch',
        '--env',
        `testDir=${variationPath}`,
        `outputFile=${variation.replace(/[^a-zA-Z0-9]/g, '-')}-min.js`,
      ],
      {
        stdio: 'inherit',
        shell: true,
      }
    );
    

    result.on('close', (code) => {
      if (code !== 0) {
        console.error(`Webpack build failed for ${variation} with code ${code}`);
      } else {
        console.log(`Build complete: ${variation}`);
      }
    });
  });

} else if (command === 'build') {
  if (!testLabel) {
    console.error('Please specify a test label (e.g., ads build csug-7)');
    process.exit(1);
  }

  const testFolderPath = path.resolve(process.cwd(), testLabel);
  const distPath = path.join(testFolderPath, 'dist');

  if (!fs.existsSync(testFolderPath)) {
    console.error(`Test folder not found: ${testFolderPath}`);
    process.exit(1);
  }

  console.log(`Building test: ${testLabel}...`);

  // Ensure dist folder exists
  if (!fs.existsSync(distPath)) {
    fs.mkdirSync(distPath);
  }

  const variations = fs.readdirSync(testFolderPath).filter(folder => {
    return fs.existsSync(path.join(testFolderPath, folder, 'src', 'code.js'));
  });

  if (variations.length === 0) {
    console.error('No valid variations found in the test folder.');
    process.exit(1);
  }

  variations.forEach((variation) => {
    const variationPath = path.join(testFolderPath, variation, 'src');
    console.log(`Compiling ${variation}...`);

    const webpackPath = path.join(__dirname, 'node_modules', '.bin', 'webpack');

    const result = spawn(
      webpackPath,
      [
        '--config',
        path.join(__dirname, 'webpack.config.js'),
        '--env',
        `testDir=${variationPath}`,
        `outputFile=${variation.replace(/[^a-zA-Z0-9]/g, '-')}-min.js`,
      ],
      {
        stdio: 'inherit',
        shell: true,
      }
    );

    result.on('close', (code) => {
      if (code !== 0) {
        console.error(`Webpack build failed for ${variation} with code ${code}`);
      } else {
        console.log(`Build complete: ${variation}`);
      }
    });
  });
} else {
  console.log('Unknown command. Use "ads generate" to create a test or "ads build <testLabel>" to build a test.');
}
