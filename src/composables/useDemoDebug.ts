import { useApiDebug } from '@/composables/useApiDebug'
import { demoEndpoints } from '@/config/demoEndpoints'

// Demo 联调 console: the generic debug controller preloaded with the demo
// endpoint presets. Kept as a named export so existing views import unchanged.
export function useDemoDebug() {
  return useApiDebug(demoEndpoints)
}
