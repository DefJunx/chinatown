/**
 * Admin accounts can be created only on first-time setup (no settings record
 * yet) or while registration is enabled. Pass the `systemSettings` query
 * result: `undefined` (still loading, or query failed) means not allowed.
 */
export function isAdminRegistrationAllowed(
  systemSettings: Record<string, unknown>[] | undefined
): boolean {
  if (!systemSettings) return false;
  return (
    systemSettings.length === 0 ||
    systemSettings[0].allowAdminRegistration === true
  );
}
