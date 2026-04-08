import { authenticateWithBiometrics, type BiometricAuthOutcome } from './biometrics';
import { getItem, removeItem, setItem } from './storage';

const SESSION_KEY = 'financeos.session';

type UnlockResult = BiometricAuthOutcome | { success: true; token: string };

export async function unlockApp(): Promise<UnlockResult> {
  const result = await authenticateWithBiometrics();
  if (!result.success) {
    return result;
  }

  const sessionToken = `session-${Date.now()}`;
  await setItem(SESSION_KEY, sessionToken);
  return { success: true, token: sessionToken } as const;
}

export async function getStoredSession() {
  return getItem(SESSION_KEY);
}

export async function clearSession() {
  await removeItem(SESSION_KEY);
}
