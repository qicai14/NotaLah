import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { test } from '@playwright/test';

// Lighthouse accessibility pass over the UAT pages, against the stack this config started. `vp run test:lighthouse`.
test('Lighthouse accessibility scores for the UAT pages', () => {
  // tsx: the script imports the UAT seed's accounts, and that seed uses extensionless imports.
  execFileSync(
    process.execPath,
    ['--import', 'tsx', path.resolve(__dirname, '../../scripts/lighthouse-evidence.mjs')],
    {
      stdio: 'inherit',
      cwd: path.resolve(__dirname, '../../server'), // where tsx is installed
    },
  );
});
