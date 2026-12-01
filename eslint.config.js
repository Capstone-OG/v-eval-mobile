import { defineConfig } from 'eslint/config';
import expo from 'eslint-config-expo/flat.js';
export default defineConfig([expo, { ignores: ['dist/**', 'node_modules/**'] }, { files: ['tests/**/*.js'], languageOptions: { globals: { setTimeout: 'readonly' } } }]);
