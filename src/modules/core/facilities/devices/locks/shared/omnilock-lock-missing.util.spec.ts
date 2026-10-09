import { BadRequestException, UnauthorizedException } from '@nestjs/common';

import { isOmnilockLockMissingError } from './omnilock-lock-missing.util';

describe('isOmnilockLockMissingError', () => {
  it('matches invalid lock id messages', () => {
    expect(
      isOmnilockLockMissingError(new BadRequestException('Invalid lock id')),
    ).toBe(true);
    expect(
      isOmnilockLockMissingError(new BadRequestException('invalid lockid')),
    ).toBe(true);
  });

  it('matches lock not exist messages', () => {
    expect(
      isOmnilockLockMissingError(
        new BadRequestException('The lock does not exist'),
      ),
    ).toBe(true);
  });

  it('does not match auth or generic errors', () => {
    expect(
      isOmnilockLockMissingError(
        new UnauthorizedException(
          'Omnilock invalid account, please check your username and password. Error code: 10007',
        ),
      ),
    ).toBe(false);
    expect(
      isOmnilockLockMissingError(new BadRequestException('Gateway is busy')),
    ).toBe(false);
  });
});
