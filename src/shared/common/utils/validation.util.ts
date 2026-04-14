import { BadRequestException } from '@nestjs/common';

/**
 * Interface for validation field configuration
 */
interface ValidationField {
  value: string | number | boolean | Date | null | undefined;
  name: string;
}

/**
 * Type for supported validation values
 */
type ValidationValue = string | number | boolean | Date | null | undefined;

/**
 * Type for object with string accessKeys and any values
 */
type ValidationObject = Record<string, ValidationValue>;

/**
 * ValidationUtils Class
 *
 * Centralized validation utilities for request validation
 * Provides both automatic and manual validation accessCredentials
 *
 * Features:
 * - Automatic object validation with field detection
 * - Manual field validation with explicit configuration
 * - Support for different data types (string, number, boolean)
 * - Detailed error messages with field names
 * - Non-throwing accessCredentials for conditional validation
 */
export class ValidationUtils {
  /**
   * Helper function to check if a field value is missing
   * @param value The value to check
   * @returns true if the value is considered missing
   *
   * @example
   * // For booleans: only undefined is considered missing
   * ValidationUtils.isFieldMissing(true)  // false (valid)
   * ValidationUtils.isFieldMissing(false) // false (valid)
   * ValidationUtils.isFieldMissing(undefined) // true (missing)
   *
   * // For strings and numbers: null, undefined and empty strings are missing
   * ValidationUtils.isFieldMissing('hello') // false (valid)
   * ValidationUtils.isFieldMissing('')      // true (missing)
   * ValidationUtils.isFieldMissing(null)    // true (missing)
   * ValidationUtils.isFieldMissing(undefined) // true (missing)
   */
  static isFieldMissing(value: ValidationValue): boolean {
    // For booleans, only validate that it's not undefined
    if (typeof value === 'boolean') {
      return value === undefined;
    }

    // For Date objects, only validate that it's not null or undefined
    if (value instanceof Date) {
      return value === null || value === undefined;
    }

    // For strings and numbers, validate null, undefined and empty strings
    return value === null || value === undefined || value === '';
  }

  /**
   * Validates that an array is not empty
   * @param array The array to validate
   * @param arrayName Name of the array for error messages
   * @throws BadRequestException if array is empty
   */
  static validateNonEmptyArray<T>(
    array: T[],
    arrayName: string = 'array',
  ): void {
    if (!array || array.length === 0) {
      throw new BadRequestException(`${arrayName} cannot be empty`);
    }
  }

  /**
   * Validates that a string is not empty or whitespace
   * @param value The string to validate
   * @param fieldName Name of the field for error messages
   * @throws BadRequestException if string is empty or whitespace
   */
  static validateNonEmptyString(
    value: string,
    fieldName: string = 'field',
  ): void {
    if (!value || value.trim().length === 0) {
      throw new BadRequestException(`${fieldName} cannot be empty`);
    }
  }

  /**
   * Validates an array of fields and throws BadRequestException if any required field is missing
   * @param fields Array of objects containing value and field name
   * @throws BadRequestException with specific message for missing fields
   *
   * @example
   * ValidationUtils.validateRequiredFieldsArray([
   *   { value: 'Hotel ABC', name: 'name' },
   *   { value: null, name: 'email' },
   *   { value: true, name: 'isActive' },
   *   { value: false, name: 'needLocks' },
   *   { value: undefined, name: 'needGateways' },
   * ]);
   * // Throws: "Missing required fields: email, needGateways"
   */
  static validateRequiredFieldsArray(fields: ValidationField[]): void {
    const missingFields: string[] = [];

    for (const field of fields) {
      if (this.isFieldMissing(field.value)) {
        missingFields.push(field.name);
      }
    }

    if (missingFields.length > 0) {
      const fieldNames = missingFields.join(', ');
      throw new BadRequestException(`Missing required fields: ${fieldNames}`);
    }
  }

  /**
   * Validates an array of fields and returns an array of missing field names
   * @param fields Array of objects containing value and field name
   * @returns Array of missing field names
   */
  static getMissingFields(fields: ValidationField[]): string[] {
    const missingFields: string[] = [];

    for (const field of fields) {
      if (this.isFieldMissing(field.value)) {
        missingFields.push(field.name);
      }
    }

    return missingFields;
  }

  /**
   * Validates an array of fields and throws BadRequestException if any required field is missing
   * Alternative version that accepts field names and values as separate arrays
   * @param fieldNames Array of field names
   * @param values Array of corresponding values
   * @throws BadRequestException with specific message for missing fields
   */
  static validateRequiredFieldsArrays(
    fieldNames: string[],
    values: ValidationValue[],
  ): void {
    if (!fieldNames || !values) {
      throw new BadRequestException('Field names and values are required');
    }

    if (fieldNames.length !== values.length) {
      throw new BadRequestException(
        'Field names and values arrays must have the same length',
      );
    }

    const fields: ValidationField[] = fieldNames.map((name, index) => ({
      name,
      value: values[index],
    }));

    this.validateRequiredFieldsArray(fields);
  }

  /**
   * Validates an object's properties and throws BadRequestException if any required field is missing
   * Automatically extracts field names and values from the object
   * @param obj Object containing the fields to validate
   * @throws BadRequestException with specific message for missing fields
   *
   * @example
   * const formData = {
   *   name: 'Hotel ABC',
   *   email: null,
   *   isActive: true,
   *   needLocks: false,
   *   needGateways: undefined,
   * };
   * ValidationUtils.validateRequiredFields(formData);
   * // Throws: "Missing required fields: email, needGateways"
   */
  static validateRequiredFields(obj: ValidationObject): void {
    if (!obj || typeof obj !== 'object') {
      throw new BadRequestException('Object is required for validation');
    }

    const fields: ValidationField[] = Object.entries(obj).map(
      ([name, value]) => ({
        name,
        value,
      }),
    );

    this.validateRequiredFieldsArray(fields);
  }

  /**
   * Validates an object's properties and returns an array of missing field names
   * Automatically extracts field names and values from the object
   * @param obj Object containing the fields to validate
   * @returns Array of missing field names
   *
   * @example
   * const formData = {
   *   name: 'Hotel ABC',
   *   email: null,
   *   isActive: true,
   *   needGateways: undefined,
   * };
   * const missingFields = ValidationUtils.getMissingFieldsFromObject(formData);
   * // Returns: ['email', 'needGateways']
   */
  static getMissingFieldsFromObject(obj: ValidationObject): string[] {
    if (!obj || typeof obj !== 'object') {
      return [];
    }

    const fields: ValidationField[] = Object.entries(obj).map(
      ([name, value]) => ({
        name,
        value,
      }),
    );

    return this.getMissingFields(fields);
  }

  /**
   * Validates that validFrom date is before validTo date
   * Only validates if both dates are provided
   * @param validFrom Start date (string, Date, or undefined)
   * @param validTo End date (string, Date, or undefined)
   * @param fieldNames Optional custom field names for error message (default: 'validFrom', 'validTo')
   * @throws BadRequestException if validFrom >= validTo
   *
   * @example
   * ValidationUtils.validateDateRange('2024-01-01', '2024-01-02'); // OK
   * ValidationUtils.validateDateRange('2024-01-02', '2024-01-01'); // Throws: "validFrom date must be before validTo date."
   * ValidationUtils.validateDateRange('2024-01-01', undefined); // OK (no validation)
   */
  static validateDateRange(
    validFrom: string | Date | null | undefined,
    validTo: string | Date | null | undefined,
    fieldNames?: { validFrom?: string; validTo?: string },
  ): void {
    // Only validate if both dates are provided
    if (!validFrom || !validTo) {
      return;
    }

    const validFromDate = new Date(validFrom);
    const validToDate = new Date(validTo);

    if (validFromDate >= validToDate) {
      const fromName = fieldNames?.validFrom || 'validFrom';
      const toName = fieldNames?.validTo || 'validTo';
      throw new BadRequestException(
        `${fromName} date must be before ${toName} date.`,
      );
    }
  }
}

// Export individual functions for backward compatibility
export const validateRequiredFields =
  ValidationUtils.validateRequiredFields.bind(ValidationUtils);
export const validateRequiredFieldsArray =
  ValidationUtils.validateRequiredFieldsArray.bind(ValidationUtils);
export const validateRequiredFieldsArrays =
  ValidationUtils.validateRequiredFieldsArrays.bind(ValidationUtils);
export const getMissingFieldsFromObject =
  ValidationUtils.getMissingFieldsFromObject.bind(ValidationUtils);
export const getMissingFields =
  ValidationUtils.getMissingFields.bind(ValidationUtils);
export const isFieldMissing =
  ValidationUtils.isFieldMissing.bind(ValidationUtils);
export const validateNonEmptyArray =
  ValidationUtils.validateNonEmptyArray.bind(ValidationUtils);
export const validateNonEmptyString =
  ValidationUtils.validateNonEmptyString.bind(ValidationUtils);
export const validateDateRange =
  ValidationUtils.validateDateRange.bind(ValidationUtils);
