import * as LocalAuthentication from 'expo-local-authentication';

export type BiometricSuccessResult = {
  success: true;
};

export type BiometricFailureResult = {
  success: false;
  error: string;
};

export type BiometricAuthOutcome = BiometricSuccessResult | BiometricFailureResult;

export async function hasBiometricHardware() {
  const hardware = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return hardware && enrolled;
}

export async function authenticateWithBiometrics(): Promise<BiometricAuthOutcome> {
  const supported = await hasBiometricHardware();
  if (!supported) {
    return { success: false, error: 'Biometrics are not available on this device.' };
  }

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock FinanceOS',
    cancelLabel: 'Cancel',
    disableDeviceFallback: false,
  });

  if (!result.success) {
    return { success: false, error: result.error ?? 'Authentication failed.' };
  }

  return { success: true };
}
