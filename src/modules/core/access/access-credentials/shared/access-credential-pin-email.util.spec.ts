import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from '../entities/access-credential.entity';
import {
  buildPasscodesForEmail,
  collectReadyPinValues,
  credentialPinKeysAreReady,
  formatPasswordAppForEmail,
  pickPinValueForEmail,
  shouldSendPinEmailImmediately,
} from './access-credential-pin-email.util';

describe('access-credential-pin-email.util', () => {
  it('sends PIN offline immediately when every key is ready', () => {
    const keys = [
      { value: '1234', isRecorded: true, lockSlotId: 1 },
      { value: '5678', isRecorded: true, lockSlotId: 2 },
    ] as any;

    expect(
      shouldSendPinEmailImmediately(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
        false,
        keys,
      ),
    ).toBe(true);
  });

  it('defers PIN online email when tenant uses queues', () => {
    const keys = [{ value: '1234', isRecorded: true, lockSlotId: 1 }] as any;

    expect(
      shouldSendPinEmailImmediately(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        true,
        keys,
      ),
    ).toBe(false);
  });

  it('requires every key to be ready before sending PIN email', () => {
    const mixedKeys = [
      { value: '1234', isRecorded: true, lockSlotId: 1 },
      { value: null, isRecorded: false, isFailed: false, lockSlotId: 2 },
    ] as any;

    expect(credentialPinKeysAreReady(mixedKeys)).toBe(false);
    expect(
      shouldSendPinEmailImmediately(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        false,
        mixedKeys,
      ),
    ).toBe(false);
  });

  it('formats a single PIN when every lock shares the same code', () => {
    expect(formatPasswordAppForEmail(['1234', '1234'])).toBe('1234');
    expect(pickPinValueForEmail([
      { value: '1234', isRecorded: true, lockSlotId: 1 },
      { value: '1234', isRecorded: true, lockSlotId: 2 },
    ] as any)).toBe('1234');
  });

  it('lists every distinct PIN when locks have different codes', () => {
    const keys = [
      { value: '1111', isRecorded: true, lockSlotId: 10 },
      { value: '2222', isRecorded: true, lockSlotId: 20 },
    ] as any;

    expect(collectReadyPinValues(keys)).toEqual(['1111', '2222']);
    expect(formatPasswordAppForEmail(collectReadyPinValues(keys))).toBe(
      '1111, 2222',
    );
    expect(buildPasscodesForEmail(keys)).toEqual([
      { pin: '1111', lockSlotId: 10 },
      { pin: '2222', lockSlotId: 20 },
    ]);
  });
});
