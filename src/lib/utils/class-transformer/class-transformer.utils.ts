export class ClassTransformerUtils {
  /**
   * Convert a comma-separated string into an array of strings.
   * Accepts: "a,b,c", ["a", "b", "c"]
   */
  static transformToStringArray(value: any): string[] {
    if (!value) {
      return [];
    }
    return Array.isArray(value)
      ? value
      : value.split(',').map((v: string) => v.trim());
  }

  /**
   * Convert a comma-separated string into an array of numbers.
   */
  static transformToNumberArray(value: any): number[] {
    if (!value) {
      return [];
    }
    if (Array.isArray(value)) {
      return value.map(val => Number(val)).filter(val => !isNaN(val));
    }
    return value
      .toString()
      .replace(/[[\]]/g, '')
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
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'string') {
      const lowerValue = value.toLowerCase();
      if (lowerValue === 'true' || lowerValue === '1') {
        return true;
      }
      if (lowerValue === 'false' || lowerValue === '0') {
        return false;
      }
    }
    if (value === 1) {
      return true;
    }
    if (value === 0) {
      return false;
    }
    return null;
  }

  /**
   * Validate and transform a date input.
   * Accepts strings in ISO 8601 format and timestamps (both seconds and milliseconds).
   * Inputs: "2021-01-01T00:00:00.000Z", "2024-03-07", "1754006400000", "1754006400"
   * Outputs: Date object
   */
  static transformToDate(value: any): Date | null {
    if (!value) {
      return null;
    }

    // Si es un string numérico o número, tratar como timestamp
    const isNumeric = !isNaN(value) && !isNaN(parseFloat(value));
    if (isNumeric) {
      const timestamp = Number(value);
      if (timestamp <= 0) {
        return null;
      }

      // Determinar si es en segundos o milisegundos
      // Si el timestamp es menor que 10000000000, asumir que está en segundos
      const dateFromTimestamp =
        timestamp < 10000000000
          ? new Date(timestamp * 1000)
          : new Date(timestamp);

      return isNaN(dateFromTimestamp.getTime()) ? null : dateFromTimestamp;
    }

    // Si no es numérico, intentar parsear como fecha ISO o formato de fecha
    const parsedDate = new Date(value);
    return isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  static convertEpochToISO(value: any): string | null {
    if (!value) {
      return null;
    }

    const epoch = Number(value);
    if (isNaN(epoch) || epoch <= 0) {
      return null;
    }

    // Determinar si es en segundos o milisegundos
    // Si el timestamp es menor que 10000000000, asumir que está en segundos
    const date = epoch < 10000000000 ? new Date(epoch * 1000) : new Date(epoch);

    return isNaN(date.getTime()) ? null : date.toISOString();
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
