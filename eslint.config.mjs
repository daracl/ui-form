// ESLint 설정: 공통 규칙은 @daracl/lint-config 에서 관리한다.
// 코드 포맷도 ESLint(@stylistic) 가 맡는다(Prettier 미사용). 값은 기존 코드에 맞췄다.
import daracl from '@daracl/lint-config/eslint';

export default daracl(
  {
    vue: false,
    html: false,
    autoImport: false,
    ignores: ['docs/**', 'docCss/**', 'asset/**', 'public/**', 'example/**', 'test-results/**', 'uitest/**', '.claude/**'],
    browser: ['src/**', 'test/browser/**'],
    node: ['*.{js,mjs,cjs,ts,mts,cts}', 'scripts/**', 'test/**'],
    // src 기준: 2칸, 큰따옴표, 세미콜론
    format: {
      commaDangle: 'always-multiline',
      arrowParens: true,
      quoteProps: 'as-needed',
    },
  },
  // 설정 파일, 빌드 스크립트, 테스트는 작은따옴표로 작성돼 있다
  {
    files: ['*.{js,mjs,cjs}', 'scripts/**', 'test/**'],
    rules: { '@stylistic/quotes': ['error', 'single', { avoidEscape: true }] },
  },
  // 빌드 스크립트와 테스트는 `try { ... } finally { a(); b(); }` 같은 한 줄 블록을 쓴다
  {
    files: ['scripts/**', 'test/**'],
    rules: { '@stylistic/max-statements-per-line': 'off' },
  },
  // 테스트는 빈 칸이 있는 배열, 이스케이프가 들어간 공격 문자열을 일부러 입력으로 쓴다
  {
    files: ['test/**'],
    rules: { 'no-sparse-arrays': 'off', 'no-useless-escape': 'off' },
  },
  // 기존 코드에 남아 있는 항목: 동작이 바뀔 수 있어 자동으로 고치지 않고 경고로 둔다. 고친 뒤 이 블록을 지운다
  {
    files: ['src/**/*.ts'],
    rules: {
      eqeqeq: ['warn', 'smart'],
      'unused-imports/no-unused-vars': ['warn', { args: 'after-used', argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none', ignoreRestSiblings: true }],
      'no-useless-escape': 'warn',
      '@typescript-eslint/no-wrapper-object-types': 'warn',
    },
  },
);
