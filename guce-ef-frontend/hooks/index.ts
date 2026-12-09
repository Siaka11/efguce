// La plupart des hooks ont migré dans `@guce/ui/hooks`
// (RFC GUCE-009 lots B2 / B3). Le barrel local re-exporte ces hooks
// pour permettre une migration progressive des imports dans les apps.
//
// Hooks encore générés localement (couplés à l'apiClient projet ou aux
// types Auth spécifiques) :
//   - useAuth (useMe, useLogin, useLogout, useDevAuthUsers)
//   - useProfileInfo

// ── Hooks générés localement ─────────────────────────────────────────
export { useMe, useLogin, useLogout, useDevAuthUsers } from './useAuth';
export type { AuthUser, LoginInput, LoginResponse } from './useAuth';
export { useProfileInfo } from './useProfileInfo';
export type { ProfileInfo } from './useProfileInfo';

// ── Re-exports depuis @guce/ui/hooks ─────────────────────────────────
export {
  useDebounce,
  useNotification,
  useFormDraft,
  hashUserIdentity,
  useFormErrors,
  useServerFormErrors,
  extractFieldErrors,
  extractErrorMessage,
  formatChildFailures,
  useApiError,
  extractApiErrorPayload,
  useNavigationGuard,
  useGuardedRouter,
  requestGuardedNavigation,
} from '@guce/ui/hooks';
export type {
  NotificationActions,
  UseFormDraftOptions,
  UseFormDraftResult,
  FormDraftErrorKind,
  FieldError,
  ApiErrorPayload,
  UseServerFormErrorsResult,
  ChildMutationFailure,
  ChildMutationAction,
  UseNavigationGuardOptions,
} from '@guce/ui/hooks';
