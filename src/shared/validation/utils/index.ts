/**
 * Validation Utils Export Module
 *
 * Provides validation utility functions and class:
 * - ValidationUtils: Main validation class with static methods
 * - getMissingFieldsFromObject: Get missing fields from objects (backward compatibility)
 * - validateRequiredFields: Validate required fields manually (backward compatibility)
 * - getMissingFields: Get missing fields manually (backward compatibility)
 */

export { ValidationUtils } from './validation.util';
export {
  getMissingFields,
  getMissingFieldsFromObject,
  validateRequiredFields,
} from './validation.util';
