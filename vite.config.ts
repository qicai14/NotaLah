import { defineConfig } from 'vite-plus';

// docs/ and Markdown are hand-written dissertation material, so lint and format cover the app code only.
export default defineConfig({
  staged: {
    '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}': 'vp check --fix',
    '*.{json,jsonc,yaml,yml,css}': 'vp fmt --no-error-on-unmatched-pattern',
  },
  lint: { ignorePatterns: ['docs/**', 'load/k6/**'], options: { typeAware: true, typeCheck: true } },
  fmt: { singleQuote: true, printWidth: 120, ignorePatterns: ['docs/**', 'load/k6/**', '**/*.md', 'pnpm-lock.yaml'] },
  // TEST_JUNIT=1 also writes JUnit XML for the 4.5 evidence script (#83).
  test: {
    // Other worktrees under .claude/ hold copies of these tests; the `scripts` filter would match them too.
    exclude: ['**/node_modules/**', '.claude/**'],
    reporters: process.env.TEST_JUNIT ? ['default', ['junit', { outputFile: 'test-results/junit.xml' }]] : ['default'],
  },
  run: {
    tasks: {
      // Type checks read @notalah/shared's built .d.ts files.
      check: {
        command:
          'vp check && node scripts/check-agents.mjs && node scripts/check-schema-docs.mjs && node scripts/check-chapter4.mjs && depcruise client/src server/src shared/src --config .dependency-cruiser.cjs --ignore-known .dependency-cruiser-known-violations.json',
        dependsOn: ['@notalah/shared#build'],
      },
      // scripts/ tests import server code that imports @notalah/shared, whose build empties dist first (#200).
      test: { command: 'vp test run scripts', dependsOn: ['@notalah/shared#build'], cache: false },
      dev: { command: 'vp run -r --parallel dev', dependsOn: ['@notalah/shared#build'], cache: false },
    },
  },
});
