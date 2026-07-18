import { useApiDebug } from '@/composables/useApiDebug'
import { testEndpoints } from '@/config/testEndpoints'

// Test module debug console: the generic debug controller preloaded with the
// test endpoint presets.
export function useTestDebug() {
  return useApiDebug(testEndpoints)
}
