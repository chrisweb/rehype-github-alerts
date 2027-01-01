import eslintPlugin from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import { configs as tseslintConfigs } from 'typescript-eslint'
import stylisticPlugin from '@stylistic/eslint-plugin'

export default defineConfig(
    globalIgnores([
        '.demo-build/',
        '.readme-test/',
        'coverage/',
        'dist/',
        'examples/simple-rehype-example/',
    ]),
    {
        name: 'custom/linter-options',
        linterOptions: {
            reportUnusedDisableDirectives: 'error',
            reportUnusedInlineConfigs: 'error',
        },
    },
    {
        name: 'custom/eslint/recommended',
        files: ['**/*.ts', '**/*.js'],
        ...eslintPlugin.configs.recommended,
    },
    {
        name: 'custom/typescript-eslint/recommended',
        files: ['**/*.ts'],
        extends: [
            ...tseslintConfigs.strictTypeChecked,
            ...tseslintConfigs.stylisticTypeChecked,
        ],
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
                warnOnUnsupportedTypeScriptVersion: true,
            },
        },
        rules: {
            '@typescript-eslint/ban-ts-comment': [
                'error',
                {
                    'ts-expect-error': 'allow-with-description',
                    'ts-ignore': 'allow-with-description',
                    'ts-nocheck': false,
                    'ts-check': false,
                    'minimumDescriptionLength': 3,
                },
            ],
        },
    },
    {
        // the tests are javascript files that run in node.js
        name: 'custom/tests',
        files: ['test/**/*.js', 'scripts/**/*.js', 'examples/demo/**/*.js'],
        languageOptions: {
            globals: {
                structuredClone: 'readonly',
                URL: 'readonly',
            },
        },
        rules: {
            'prefer-const': 'error',
            'no-var': 'error',
            'eqeqeq': 'error',
        },
    },
    {
        // the demo page runs in the browser, its test partly too
        name: 'custom/demo',
        files: ['examples/demo/**/*.js', 'test/demo/**/*.js'],
        languageOptions: {
            globals: {
                document: 'readonly',
                getComputedStyle: 'readonly',
                getSelection: 'readonly',
                matchMedia: 'readonly',
                navigator: 'readonly',
                setTimeout: 'readonly',
                window: 'readonly',
            },
        },
    },
    {
        name: 'custom/scripts',
        files: ['scripts/**/*.js'],
        languageOptions: {
            globals: {
                console: 'readonly',
            },
        },
    },
    {
        name: 'custom/stylistic/recommended',
        files: ['**/*.ts', '**/*.js'],
        plugins: {
            '@stylistic': stylisticPlugin,
        },
        rules: {
            // this removes all legacy rules from eslint, typescript-eslint and react
            ...stylisticPlugin.configs['disable-legacy'].rules,
            // this adds the recommended rules from stylistic
            ...stylisticPlugin.configs['recommended'].rules,
            // custom rules
            // https://github.com/typescript-eslint/typescript-eslint/issues/1824
            '@stylistic/indent': ['warn', 4],
            '@stylistic/quotes': ['warn', 'single', { avoidEscape: true, allowTemplateLiterals: 'always' }],
            '@stylistic/semi': ['warn', 'never'],
            '@stylistic/eol-last': 'off',
            '@stylistic/comma-dangle': ['warn', 'only-multiline'],
            '@stylistic/padded-blocks': 'off',
            '@stylistic/spaced-comment': 'off',
            '@stylistic/multiline-ternary': ['warn', 'always-multiline', { ignoreJSX: false }],
            '@stylistic/arrow-parens': ['warn', 'as-needed', { requireForBlockBody: true }],
            '@stylistic/brace-style': ['warn', '1tbs', { allowSingleLine: true }],
            '@stylistic/operator-linebreak': ['warn', 'after'],
            '@stylistic/no-multiple-empty-lines': ['warn'],
            '@stylistic/no-trailing-spaces': ['warn'],
        },
    },
    {
        name: 'custom/typescript-eslint/overrides',
        files: ['**/*.ts'],
        rules: {
            '@typescript-eslint/dot-notation': 'off',
        },
    },
)
