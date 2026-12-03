import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/react-vite'

export default {
  stories: ['../src/components/**/*.stories.tsx'],
  framework: {
    name: '@storybook/react-vite',
    options: {
      builder: {
        viteConfigPath: fileURLToPath(
          new URL('./vite.config.ts', import.meta.url),
        ),
      },
    },
  },
  typescript: { reactDocgen: false },
} satisfies StorybookConfig
