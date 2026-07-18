import { useApiDebug } from '@/composables/useApiDebug'
import { commonEndpoints } from '@/config/commonEndpoints'

// Common debugging console: the generic debug controller preloaded with the
// read-only common endpoint presets (version / setting).
export function useCommonDebug() {
  return useApiDebug(commonEndpoints)
}
