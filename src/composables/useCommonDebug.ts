import { useApiDebug } from '@/composables/useApiDebug'
import { commonEndpoints } from '@/config/commonEndpoints'

// Common 联调 console: the generic debug controller preloaded with the
// read-only common endpoint presets (version / changelog / setting).
export function useCommonDebug() {
  return useApiDebug(commonEndpoints)
}
