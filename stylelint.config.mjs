// Stylelint 설정: 공통 규칙은 @daracl/lint-config 에서 관리한다(SCSS).
export default {
  extends: ['@daracl/lint-config/stylelint'],
  overrides: [
    {
      files: ['**/*.scss'],
      rules: {
        // 구형 브라우저용 flexbox 속성(-webkit-box-*, -ms-flex-*)을 같이 내보낸다. 자동 수정하면 배포 CSS 가 달라지므로 그대로 둔다
        'property-no-deprecated': null,
        'declaration-block-no-redundant-longhand-properties': null,
        // 12단 그리드 폭(8.33333333% 등)
        'number-max-precision': null,
        // 주석 문단을 빈 `//` 줄로 나눈다
        'scss/comment-no-empty': null,
      },
    },
  ],
};
