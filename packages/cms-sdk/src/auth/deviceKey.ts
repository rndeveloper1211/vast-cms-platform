import {createMMKV} from 'react-native-mmkv';
import uuid from 'react-native-uuid';
import {RSAKeychain} from 'react-native-rsa-native';
import {DEVICE_KEY_TAG} from './config';

const storage = createMMKV({id: 'vast-device-auth'});
const DEVICE_ID_KEY = 'device-id';
const DEVICE_KEY_READY = 'device-key-ready';

function keyLog(step: string) {
  if (__DEV__) console.log(`[AUTH] ${step}`);
}

export async function getDeviceId(): Promise<string> {
  const existing = storage.getString(DEVICE_ID_KEY);
  if (existing) return existing;
  const value = String(uuid.v4());
  storage.set(DEVICE_ID_KEY, value);
  return value;
}

function pem(value: string): string {
  const input = value.trim();
  const match = /^-----BEGIN (RSA PUBLIC KEY|PUBLIC KEY)-----([A-Za-z0-9+/=\s]+)-----END \1-----$/.exec(input);
  const label = match?.[1] ?? 'PUBLIC KEY';
  const body = (match?.[2] ?? input).replace(/\s+/g, '');
  if (!body || body.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(body)) {
    throw new Error('Invalid device public key format.');
  }
  return ['-----BEGIN ' + label + '-----', ...(body.match(/.{1,64}/g) ?? []), '-----END ' + label + '-----'].join('\n');
}

export async function getPublicKeyPem(): Promise<string> {
  keyLog('Checking Android Keystore for device key');
  let publicKey: string | undefined;
  try {
    publicKey = await RSAKeychain.getPublicKey(DEVICE_KEY_TAG);
  } catch {
    // Some versions throw when the alias is missing instead of returning undefined.
    keyLog('Existing device key lookup failed; attempting key generation');
  }
  if (!publicKey) {
    keyLog('No device key found; generating RSA-2048 key');
    // Installed typings confirm the order: (keyTag, keySize).
    const generated = await RSAKeychain.generateKeys(DEVICE_KEY_TAG, 2048);
    publicKey = generated.public;
    storage.set(DEVICE_KEY_READY, true);
    keyLog('RSA-2048 key generated');
  }
  if (!publicKey) throw new Error('Device public key is unavailable.');
  return pem(publicKey);
}

export async function signChallenge(action: 'LOGIN' | 'REFRESH', nonce: string, deviceId: string, requestHash: string) {
  if (!nonce || !deviceId || !requestHash) throw new Error('Cannot sign an incomplete device challenge.');
  const message = `${action}|${nonce}|${deviceId}|${requestHash}`;
  return RSAKeychain.signWithAlgorithm(message, DEVICE_KEY_TAG, 'SHA256withRSA');
}

export async function resetDeviceKey(): Promise<void> {
  await RSAKeychain.deletePrivateKey(DEVICE_KEY_TAG);
  storage.remove(DEVICE_ID_KEY);
  storage.remove(DEVICE_KEY_READY);
}
