const path = require('path');
const { runTests } = require('@vscode/test-electron');

async function main() {
  try {
    const extensionDevelopmentPath = path.resolve(__dirname, '..');
    const extensionTestsPath = path.resolve(
      __dirname,
      '..',
      'dist',
      'extension',
      'tests',
      'integration',
      'index.js',
    );

    await runTests({
      version: '1.85.0',
      extensionDevelopmentPath,
      extensionTestsPath,
      launchArgs: ['--disable-extensions'],
    });
  } catch (error) {
    console.error('Integration tests failed to run.', error);
    process.exit(1);
  }
}

main();
