import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: 'localhost', port: 5173, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/testSetup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/testSetup.ts'],
      reporter: ['text', 'html', 'json-summary', 'lcov'],
      thresholds: {
        statements: 80,
        branches: 75,
        functions: 78,
        lines: 80,
        'src/utils/{calendarDate,recordValidation}.ts': { lines: 95 },
        'src/features/application/applicationFields.ts': { lines: 95 },
        'src/services/*.ts': { lines: 90 },
        'src/features/dashboard/dashboardData.ts': { lines: 90 },
      },
    },
  },
})
