export class ClassTransformerUtils {
  /**
   * Convert a comma-separated string into an array of strings.
   */
  static transformToStringArray(value: any): string[] {
    if (!value) return [];
    return Array.isArray(value)
      ? value
      : value.split(',').map((v: string) => v.trim());
  }

  /**
   * Convert a comma-separated string into an array of numbers.
   */
  static transformToNumberArray(value: any): number[] {
    if (!value) return [];
    return Array.isArray(value)
      ? value
      : value
          .split(',')
          .map((val: string) => Number(val.trim()))
          .filter((val: number) => !isNaN(val));
  }

  /**
   * Convert a value into a number, returning `null` if invalid.
   */
  static transformToNumber(value: any): number | null {
    const num = Number(value);
    return isNaN(num) ? null : num;
  }

  /**
   * Convert a value into a boolean.
   * Accepts: "true", "false", "True", "False", 1, 0, "1", "0".
   */
  static transformToBoolean(value: any): boolean | null {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
      const lowerValue = value.toLowerCase();
      if (lowerValue === 'true' || lowerValue === '1') return true;
      if (lowerValue === 'false' || lowerValue === '0') return false;
    }
    if (value === 1) return true;
    if (value === 0) return false;
    return null;
  }

  /**
   * Validate and transform a date input.
   * Accepts strings in ISO 8601 format.
   */
  static transformToDate(value: any): string | null {
    if (!value || typeof value !== 'string') return null;

    const date = new Date(value);
    return isNaN(date.getTime()) ? null : value; // Return original string if valid, otherwise null
  }
}

/*
Accepted Values for Each Transformation
  -                         Accepted Values	                            Rejected Values
  transformToStringArray	  "a,b,c", ["a", "b", "c"]	                  null, undefined, objects
  transformToNumberArray	  "1,2,3", [1, 2, 3]	                        "a,b,c", objects
  transformToNumber	        "1", 1	                                    "abc", null, objects
  transformToBoolean	      true, false, "true", "false", 1, 0          "yes", "no", objects
  transformToDate	          "2021-01-01T00:00:00.000Z", "2024-03-07"	  "07-03-2024", "invalid-date"
  */
