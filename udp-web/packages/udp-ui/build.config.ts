import { defineBuildConfig } from 'unbuild';

export default defineBuildConfig({
  clean: true,
  declaration: true,
  entries: [
    {
      builder: 'mkdist',
      input: './src',
      loaders: ['vue'],
      pattern: ['**/*.vue'],
    },
    {
      builder: 'mkdist',
      format: 'esm',
      input: './src',
      loaders: ['js', 'ts'],
      pattern: ['**/*.ts', '**/*.scss'],
    },
  ],
  rollup: {
    emitCJS: false,
  },
  externals: [
    'vue',
    'vue-demi',
    '@element-plus/icons-vue',
    'element-plus',
    '@vueuse/core',
  ],
});
