import { defineConfig } from '@playwright/test'
import base from './year-backup.config'

export default defineConfig({
  ...base,
  testMatch: 'material-capture.spec.ts',
  outputDir: process.env['HEALTH_CAPTURE_OUTPUT'] ?? '/tmp/health-material-captures',
})
