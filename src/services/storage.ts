import * as SecureStore from 'expo-secure-store';

const defaultOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export async function setItem(key: string, value: string) {
  await SecureStore.setItemAsync(key, value, defaultOptions);
}

export async function getItem(key: string) {
  return SecureStore.getItemAsync(key);
}

export async function removeItem(key: string) {
  await SecureStore.deleteItemAsync(key);
}

export async function setJson<T>(key: string, value: T) {
  await setItem(key, JSON.stringify(value));
}

export async function getJson<T>(key: string) {
  const stored = await getItem(key);
  return stored ? (JSON.parse(stored) as T) : null;
}
