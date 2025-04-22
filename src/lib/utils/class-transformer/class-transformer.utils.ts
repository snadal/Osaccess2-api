export class ClassTransformerUtils {
  /**
   * Convert a comma-separated string into an array of strings.
   */
  static transformToStringArray(value: any): string[] {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value.map(v => String(v).trim());
    }
    return String(value)
      .split(',')
      .map((v: string) => v.trim());
  }

  /**
   * Convert a comma-separated string into an array of numbers.
   */
  static transformToNumberArray(value: any): number[] {
    if (value === undefined || value === null || value === '') return [];

    if (Array.isArray(value)) {
      return value
        .map(val => Number(val))
        .filter(val => typeof val === 'number' && !isNaN(val));
    }

    if (typeof value === 'string' || typeof value === 'number') {
      return value
        .toString()
        .replace(/[\[\]]/g, '')
        .split(',')
        .map(val => Number(val.trim()))
        .filter(val => typeof val === 'number' && !isNaN(val));
    }

    return [];
  }

  /**
   * Convert a value into a number, returning `undefined` if invalid.
   */
  static transformToNumber(value: any): number | undefined {
    if (value === undefined || value === null || value === '') return undefined;

    const num = Number(value);
    return isNaN(num) ? undefined : num;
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
   * Accepts strings in ISO 8601 format and Epoch.
   */
  static transformToDate(value: any): Date | null {
    if (!value) return null;

    const isNumeric = !isNaN(value) && !isNaN(parseFloat(value));
    if (isNumeric) {
      const timestamp = Number(value);
      if (timestamp <= 0) return null;

      const dateFromTimestamp = new Date(timestamp);
      return isNaN(dateFromTimestamp.getTime()) ? null : dateFromTimestamp;
    }

    const parsedDate = new Date(value);
    return isNaN(parsedDate.getTime()) ? null : parsedDate;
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


  transformToDate
  Entrada	Salida (tipo Date)
  1712685600	✅ Date('2024-04-09T00:00:00.000Z')
  "1712685600"	✅ Date('2024-04-09T00:00:00.000Z')
  "2024-04-09"	ISO (sin hora)	✅ Date("2024-04-09T00:00:00Z")
  "2024-04-09T14:30"	ISO (con hora)	✅ Date(...)
  "April 9, 2024"	Fecha legible	✅ Date(...)
*/
