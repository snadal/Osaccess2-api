import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

import { assertValidRights } from '../rights-catalog';

@ValidatorConstraint({ name: 'isValidRights', async: false })
export class IsValidRightsConstraint implements ValidatorConstraintInterface {
  validate(rights: unknown): boolean {
    if (rights === undefined || rights === null) {
      return true;
    }

    if (!Array.isArray(rights)) {
      return false;
    }

    if (!rights.every(item => typeof item === 'string')) {
      return false;
    }

    try {
      assertValidRights(rights);
      return true;
    } catch {
      return false;
    }
  }

  defaultMessage(): string {
    return 'rights must be an array of valid right keys from the catalog';
  }
}

export function IsValidRights(validationOptions?: ValidationOptions) {
  return function IsValidRightsDecorator(
    object: object,
    propertyName: string,
  ): void {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidRightsConstraint,
    });
  };
}
