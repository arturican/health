import { defineConfig } from '@playwright/test'
import base from './year-backup.config'

export default defineConfig({
  ...base,
  testDir: '..',
  testMatch: ['material-capture.spec.ts', 'material-theme.spec.ts'],
  outputDir: process.env['HEALTH_CAPTURE_OUTPUT'] ?? '/tmp/health-material-captures',
})
