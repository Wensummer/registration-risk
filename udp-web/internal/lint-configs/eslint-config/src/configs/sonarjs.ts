import type { Linter } from 'eslint';

import pluginSonarjs from 'eslint-plugin-sonarjs';

export async function sonarjs(): Promise<Linter.Config[]> {
  return [
    {
      plugins: {
        sonarjs: pluginSonarjs,
      },
      rules: {
        'sonarjs/cognitive-complexity': ['warn', 15],
      },
    },
  ];
}
