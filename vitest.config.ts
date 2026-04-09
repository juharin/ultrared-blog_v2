import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    globals: true,
    exclude: ['node_modules', 'e2e', '.next', '.claude'],
  },
  resolve: {
    alias: {
      '@/lib': path.resolve(__dirname, 'lib'),
      '@/data': path.resolve(__dirname, 'data'),
      '@/components': path.resolve(__dirname, 'components'),
    },
  },
})
