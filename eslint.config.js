import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import pluginVue from 'eslint-plugin-vue';

export default [
  { ignores: ['dist/**', 'node_modules/**', 'scripts/**', 'public/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.{ts,vue}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        parser: tseslint.parser,
      },
    },
    rules: {
      'no-nested-ternary': 'error',
      curly: ['error', 'all'],
      eqeqeq: ['error', 'always'],
      'brace-style': ['error', '1tbs', { allowSingleLine: false }],
      'padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
        { blankLine: 'always', prev: '*', next: 'try' },
        { blankLine: 'always', prev: 'try', next: '*' },
        { blankLine: 'always', prev: '*', next: 'return' },
      ],
      'id-denylist': ['error', 'res', 'val', 'tmp', 'list', 'obj', 'cb'],
      'no-unused-expressions': ['error', { allowShortCircuit: false, allowTernary: false }],
      'max-depth': ['error', 3],
      'no-empty': ['error', { allowEmptyCatch: false }],
      'prefer-const': 'error',
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
      complexity: ['error', 15],
      'no-debugger': 'error',
      'no-console': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/define-macros-order': [
        'error',
        { order: ['defineOptions', 'defineProps', 'defineEmits', 'defineSlots'] },
      ],
      'vue/require-explicit-emits': 'error',
      'vue/no-v-html': 'error',
      'vue/multi-word-component-names': 'off',
      'vue/max-attributes-per-line': 'off',
      'vue/singleline-html-element-content-newline': 'off',
      'vue/html-self-closing': 'off',
    },
  },
  {
    files: ['tests/**/*.ts', '**/*.spec.ts', '**/*.test.ts', '**/logger.ts'],
    rules: {
      'no-console': 'off',
    },
  },
  {
    files: ['src/core/**/*.{ts,vue}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/modules', '@/modules/**', '../**/modules/**'],
              message: 'src/core/** 僅限基礎設施與靜態資料，禁止反向匯入 @/modules/**',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/components/**/*.{ts,vue}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'vue-router',
              message: 'src/components/** 僅限純 UI 元件，禁止匯入 vue-router',
            },
          ],
          patterns: [
            {
              group: [
                '@/modules',
                '@/modules/**',
                '../**/modules/**',
                '@/core/router',
                '@/core/router/**',
                '../**/core/router/**',
                '@/core/data',
                '@/core/data/**',
                '../**/core/data/**',
                '@/engine',
                '@/engine/**',
                '../**/engine/**',
                '@/core/toast',
                '@/core/toast/**',
                '../**/core/toast/**',
                '@/core/state',
                '@/core/state/**',
                '../**/core/state/**',
                '@/core/stores',
                '@/core/stores/**',
                '../**/core/stores/**',
                '@/core/http',
                '@/core/http/**',
                '../**/core/http/**',
                '@/mocks',
                '@/mocks/**',
                '../**/mocks/**',
              ],
              message:
                'src/components/** 僅限跨模組無狀態純 UI 元件（僅允許 vue / icons / vue-i18n / @/core/(i18n|utils|types)），禁止匯入模組、路由、資料、引擎、狀態、HTTP 或 Mocks',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,vue}'],
    ignores: [
      '**/*Canvas*.{ts,vue}',
      '**/*Renderer.ts',
      '**/*Stage*.{ts,vue}',
      '**/*Data.ts',
      '**/*Scene.ts',
      '**/*Builders.ts',
      '**/*Updater.ts',
      '**/*Mesh.ts',
      '**/*Physics.ts',
      '**/*ParticleHelpers.ts',
      '**/*BrewingHelpers.ts',
      '**/*TubeHelpers.ts',
      '**/*PackingHelpers.ts',
      'src/engine/pixi/**',
      'src/core/data/**',
      '**/*.spec.ts',
      '**/*.test.ts',
    ],
    rules: {
      'no-magic-numbers': [
        'error',
        {
          ignore: [-1, 0, 1, 2, 100],
          ignoreArrayIndexes: true,
          ignoreDefaultValues: false,
          enforceConst: true,
        },
      ],
    },
  },
];
