// Process statuses are public. Handler exit values and HTTP codes are not.
export const exitCodes = {
  success: 0,
  internal_error: 1,
  invalid_argument_or_unsupported: 2,
  authentication_or_permission: 3,
  missing_or_conflict: 4,
  service_job_network_or_billing: 5,
  partial_success: 10,
  unhealthy: 1,
} as const;

export function processStatus(exit: number) {
  if (exit === 11) return exitCodes.invalid_argument_or_unsupported;
  if (exit === 4) return exitCodes.authentication_or_permission;
  if (exit === 5 || exit === 6) return exitCodes.missing_or_conflict;
  if (exit >= 7 && exit !== exitCodes.partial_success)
    return exitCodes.service_job_network_or_billing;
  return exit;
}
