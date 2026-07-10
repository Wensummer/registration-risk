import { defineBuildConfig } from 'unbuild';

export default defineBuildConfig({
  clean: true,
  declaration: true,
  failOnWarn: false, // 允许构建在警告时继续（处理类型推断警告）
  entries: [
    // Vue 文件处理
    {
      builder: 'mkdist',
      input: './src',
      loaders: ['vue'],
      pattern: ['**/*.vue'],
    },
    // JS 文件处理
    {
      builder: 'mkdist',
      format: 'esm',
      input: './src',
      loaders: ['js'],
      pattern: ['**/*.js'],
    },
    // TypeScript 文件处理（如果未来有）
    {
      builder: 'mkdist',
      format: 'esm',
      input: './src',
      loaders: ['js'],
      pattern: ['**/*.ts'],
    },
    // CSS 文件处理（新增）
    {
      builder: 'mkdist',
      input: './src',
      pattern: ['**/*.css'],
    },
    // 字体文件处理（新增）
    {
      builder: 'mkdist',
      input: './src',
      pattern: ['**/*.woff', '**/*.woff2', '**/*.ttf', '**/*.eot'],
    },
  ],
});
