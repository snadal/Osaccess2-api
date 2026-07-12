import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';

import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from '../entities/access-credential.entity';
import {
  buildPasscodesForEmail,
  collectReadyPinValues,
  credentialPinKeysAreReady,
  enrichPasscodesForEmail,
  formatPasswordAppForEmail,
  formatPasswordAppFromEnrichedPasscodes,
  formatRoomLabelForEmail,
  isPinKeyReadyForEmail,
  pickPinValueForEmail,
  resolvePinEmailRecipientName,
  shouldSendPinEmailImmediately,
} from './access-credential-pin-email.util';

describe('access-credential-pin-email.util', () => {
  it('sends PIN offline immediately when every key has a value', () => {
    const keys = [
      { value: '1234', lockSlotId: 1 },
      { value: '5678', lockSlotId: 2 },
    ] as any;

    expect(
      shouldSendPinEmailImmediately(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
        false,
        keys,
      ),
    ).toBe(true);
  });

  it('treats offline PIN keys as ready when value exists without isRecorded', () => {
    const keys = [{ value: '1234', lockSlotId: 1 }] as any;

    expect(
      isPinKeyReadyForEmail(
        keys[0],
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
      ),
    ).toBe(true);
    expect(
      credentialPinKeysAreReady(
        keys,
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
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

  it('requires every online key to be recorded before sending PIN email', () => {
    const mixedKeys = [
      { value: '1234', isRecorded: true, lockSlotId: 1 },
      { value: null, isRecorded: false, isFailed: false, lockSlotId: 2 },
    ] as any;

    expect(
      credentialPinKeysAreReady(
        mixedKeys,
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ),
    ).toBe(false);
    expect(
      shouldSendPinEmailImmediately(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        false,
        mixedKeys,
      ),
    ).toBe(false);
  });

  it('formats a single PIN when every lock shares the same code', () => {
    const type = ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE;

    expect(formatPasswordAppForEmail(['1234', '1234'])).toBe('1234');
    expect(
      pickPinValueForEmail(
        [
          { value: '1234', lockSlotId: 1 },
          { value: '1234', lockSlotId: 2 },
        ] as any,
        type,
      ),
    ).toBe('1234');
  });

  it('lists every distinct PIN when locks have different codes', () => {
    const type = ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE;
    const keys = [
      { value: '1111', lockSlotId: 10 },
      { value: '2222', lockSlotId: 20 },
    ] as any;

    expect(collectReadyPinValues(keys, type)).toEqual(['1111', '2222']);
    expect(formatPasswordAppForEmail(collectReadyPinValues(keys, type))).toBe(
      '1111, 2222',
    );
    expect(buildPasscodesForEmail(keys, type)).toEqual([
      { pin: '1111', lockSlotId: 10 },
      { pin: '2222', lockSlotId: 20 },
    ]);
  });

  it('formats room and lock slot labels for each distinct PIN', () => {
    const passcodes = enrichPasscodesForEmail(
      [
        { pin: '0548848', lockSlotId: 1 },
        { pin: '3041703', lockSlotId: 2 },
      ],
      {
        lockSlotsById: new Map([
          [1, { id: 1, name: 'Main door', subSpaceId: 10 } as any],
          [2, { id: 2, name: 'Bathroom', subSpaceId: 20 } as any],
        ]),
        subSpacesById: new Map([
          [
            10,
            {
              id: 10,
              spaceId: 100,
              space: { id: 100, code: 1, description: 'Suite' },
            } as any,
          ],
          [
            20,
            {
              id: 20,
              spaceId: 200,
              space: { id: 200, code: 2, description: 'Suite', name: '' },
            } as any,
          ],
        ]),
        spacesById: new Map(),
      },
    );

    expect(
      formatRoomLabelForEmail({
        id: 100,
        code: 1,
        description: 'Suite',
        name: '',
      }),
    ).toBe('001 Suite');
    expect(
      formatPasswordAppFromEnrichedPasscodes(passcodes, LANG_ENUM.ENGLISH),
    ).toBe(
      'Room 001 Suite · Lock slot Main door: 0548848 | Room 002 Suite · Lock slot Bathroom: 3041703',
    );
  });

  it('resolves room label from spacesById when sub-space has no nested space', () => {
    const lookup = {
      lockSlotsById: new Map([
        [1, { id: 1, name: 'Entrance 1', subSpaceId: 10 } as any],
      ]),
      subSpacesById: new Map([[10, { id: 10, spaceId: 100 } as any]]),
      spacesById: new Map([
        [100, { id: 100, code: 3, description: 'Double', name: '' }],
      ]),
    };

    const passcodes = enrichPasscodesForEmail(
      [{ pin: '63875024', lockSlotId: 1 }],
      lookup,
    );

    expect(passcodes[0].roomLabel).toBe('003 Double');
    expect(
      formatPasswordAppFromEnrichedPasscodes(passcodes, LANG_ENUM.ENGLISH),
    ).toBe('Room 003 Double · Lock slot Entrance 1: 63875024');
  });

  it('resolves recipientName from access-policy owner or email fallback', () => {
    expect(
      resolvePinEmailRecipientName(
        { owner: { name: 'Jane Staff' } } as any,
        'jane@hotel.com',
      ),
    ).toBe('Jane Staff');

    expect(
      resolvePinEmailRecipientName({ owner: {} } as any, 'john.doe@hotel.com'),
    ).toBe('john.doe');

    expect(resolvePinEmailRecipientName({ owner: {} } as any, null)).toBe(
      'User',
    );
  });
});
