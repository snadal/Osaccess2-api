import { BadRequestException } from '@nestjs/common';
import type { Repository } from 'typeorm';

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
 * Type for object with string keys and any values
 */
type ValidationObject = Record<string, ValidationValue>;

/**
 * Parameters interface for validateEntitySensitiveFields operation
 */
export interface ValidateEntitySensitiveFieldsParams<T> {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** Array of sensitive field names to validate */
  requestedSensitiveFields: string[];
}

/**
 * ValidationUtils Class
 *
 * Centralized validation utilities for request validation
 * Provides both automatic and manual validation methods
 *
 * Features:
 * - Automatic object validation with field detection
 * - Manual field validation with explicit configuration
 * - Support for different data types (string, number, boolean)
 * - Detailed error messages with field names
 * - Non-throwing methods for conditional validation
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
   * Validates that all requested relations exist in the entity metadata
   * @param repository TypeORM repository instance
   * @param requestedRelations Array of relation names to validate
   * @returns Array of valid relations that exist in the entity
   * @throws BadRequestException if any requested relation doesn't exist
   *
   * @example
   * const validRelations = ValidationUtils.validateEntityRelations(
   *   this.clusterRepository,
   *   ['createdBy', 'tenants'],
   * );
   * // Returns: ['createdBy'] if 'tenants' doesn't exist in Cluster entity
   * // Throws: "The following relations are not valid for Cluster: tenants"
   */
  static validateEntityRelations<T>(
    repository: Repository<T>,
    requestedRelations: string[],
  ): string[] {
    if (!requestedRelations || requestedRelations.length === 0) {
      return [];
    }

    // Get entity name from repository metadata
    const entityName = repository.metadata.name || 'Entity';

    // Get valid relations from entity metadata
    const entityRelations = repository.metadata.relations.map(
      relation => relation.propertyName,
    );

    // Validate that all requested relations exist in the entity
    const invalidRelations = requestedRelations.filter(
      relation => !entityRelations.includes(relation),
    );

    if (invalidRelations.length > 0) {
      throw new BadRequestException(
        `The following relations are not valid for ${entityName}: ${invalidRelations.join(', ')}`,
      );
    }

    // Return only the valid relations
    return requestedRelations.filter(relation =>
      entityRelations.includes(relation),
    );
  }

  /**
   * Validates that the requested sort field exists in the entity metadata
   * @param repository TypeORM repository instance
   * @param sortField Field name to validate for sorting
   * @returns The validated sort field name
   * @throws BadRequestException if the sort field doesn't exist in the entity
   *
   * @example
   * const validSortField = ValidationUtils.validateEntitySortField(
   *   this.clusterRepository,
   *   'name',
   * );
   * // Returns: 'name' if it exists in Cluster entity
   * // Throws: "Invalid sort field for Cluster: invalidField"
   */
  static validateEntitySortField<T>(
    repository: Repository<T>,
    sortField: string,
  ): string {
    if (!repository) {
      throw new BadRequestException('Repository is required');
    }

    this.validateNonEmptyString(sortField, 'Sort field');

    // Get entity name from repository metadata
    const entityName = repository.metadata.name || 'Entity';

    // Get valid sort fields from entity metadata
    const entityColumns = repository.metadata.columns.map(
      col => col.propertyName,
    );

    // Validate that the sort field exists in the entity
    if (!entityColumns.includes(sortField)) {
      throw new BadRequestException(
        `Invalid sort field for ${entityName}: ${sortField}`,
      );
    }

    return sortField;
  }

  /**
   * Validates and filters sensitive fields that exist in the entity metadata
   * @param params Parameters object
   * @param params.repository The TypeORM repository instance
   * @param params.requestedSensitiveFields Array of sensitive field names to validate
   * @returns Array of valid sensitive field names that exist in the entity
   * @throws BadRequestException if any sensitive field doesn't exist in the entity
   *
   * @example
   * const validSensitiveFields = ValidationUtils.validateEntitySensitiveFields({
   *   repository: this.clusterRepository,
   *   requestedSensitiveFields: ['databasePassword', 'apiKey'],
   * });
   * // Returns: ['databasePassword'] if 'apiKey' doesn't exist in Cluster entity
   * // Throws: "The following sensitive fields are not valid for Cluster: apiKey"
   */
  static validateEntitySensitiveFields<T>(
    params: ValidateEntitySensitiveFieldsParams<T>,
  ): string[] {
    const { repository, requestedSensitiveFields } = params;

    if (!repository) {
      throw new BadRequestException('Repository is required');
    }

    if (!requestedSensitiveFields || requestedSensitiveFields.length === 0) {
      return [];
    }

    // Get entity name from repository metadata
    const entityName = repository.metadata.name || 'Entity';

    // Get valid fields from entity metadata
    const entityColumns = repository.metadata.columns.map(
      col => col.propertyName,
    );

    // Validate that all requested sensitive fields exist in the entity
    const invalidSensitiveFields = requestedSensitiveFields.filter(
      field => !entityColumns.includes(field),
    );

    if (invalidSensitiveFields.length > 0) {
      throw new BadRequestException(
        `The following sensitive fields are not valid for ${entityName}: ${invalidSensitiveFields.join(', ')}`,
      );
    }

    // Return only the valid sensitive fields
    return requestedSensitiveFields.filter(field =>
      entityColumns.includes(field),
    );
  }

  /**
   * Validates and filters fields that exist in the entity metadata
   * @param repository TypeORM repository instance
   * @param requestedFields Array of field names to validate
   * @returns Array of valid field names that exist in the entity
   * @throws BadRequestException if any field doesn't exist in the entity
   *
   * @example
   * const validFields = ValidationUtils.validateEntityFields(
   *   this.clusterRepository,
   *   ['name', 'description', 'invalidField'],
   * );
   * // Returns: ['name', 'description'] if 'invalidField' doesn't exist in Cluster entity
   * // Throws: "The following fields are not valid for Cluster: invalidField"
   */
  static validateEntityFields<T>(
    repository: Repository<T>,
    requestedFields: string[],
  ): string[] {
    if (!repository) {
      throw new BadRequestException('Repository is required');
    }

    if (!requestedFields || requestedFields.length === 0) {
      return [];
    }

    // Get entity name from repository metadata
    const entityName = repository.metadata.name || 'Entity';

    // Get valid fields from entity metadata
    const entityColumns = repository.metadata.columns.map(
      col => col.propertyName,
    );

    // Validate that all requested fields exist in the entity
    const invalidFields = requestedFields.filter(
      field => !entityColumns.includes(field),
    );

    if (invalidFields.length > 0) {
      throw new BadRequestException(
        `The following fields are not valid for ${entityName}: ${invalidFields.join(', ')}`,
      );
    }

    // Return only the valid fields
    return requestedFields.filter(field => entityColumns.includes(field));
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
export const validateEntityRelations =
  ValidationUtils.validateEntityRelations.bind(ValidationUtils);
export const validateEntitySortField =
  ValidationUtils.validateEntitySortField.bind(ValidationUtils);
export const validateEntitySensitiveFields =
  ValidationUtils.validateEntitySensitiveFields.bind(ValidationUtils);
export const validateEntityFields =
  ValidationUtils.validateEntityFields.bind(ValidationUtils);
