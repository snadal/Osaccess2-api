/**
 * Clase PasswordManager para generar contraseñas basadas en diferentes tipos y parámetros.
 */
export default class PasswordManager {
  /**
   * Método principal para crear una contraseña.
   * @param {string} type - Tipo de contraseña a generar.
   * @param {number} begin - Tiempo de inicio en milisegundos.
   * @param {number} end - Tiempo de fin en milisegundos.
   * @param {string} ycode - Código del año.
   * @param {string} mcode - Código secreto.
   * @param {boolean} isExclusive - Indica si es una contraseña exclusiva.
   * @param {number} numGenerated - Número generado.
   * @returns {string} - Contraseña generada.
   */
  static createPwd(type, begin, end, ycode, mcode, isExclusive, numGenerated) {
    try {
      // Generar las horas de inicio y codificarlas.
      let beginHour = this.generateBeginHours(begin);
      beginHour = this.encodeBegin(beginHour, ycode);

      // Obtener el valor de tiempo basado en el tipo de contraseña.
      const timeVal = this.getTimeVal(type, begin, end, numGenerated);
      if (timeVal === -1) {
        throw new Error("Invalid time value.");
      }

      // Construir la contraseña inicial
      let pwd = `${String(beginHour).padStart(4, "0")}${timeVal}`;

      // Aplicar varias capas de encriptación
      pwd = this.encryptByAdding(pwd);
      pwd = this.encryptOneByOne(pwd);
      pwd = this.encryptByCheckingSum(pwd, isExclusive);
      pwd = this.encryptByBinary(pwd);
      pwd = this.encryptByChangingPos(pwd, mcode);
      pwd = this.encryptByMap(pwd, mcode);

      return pwd;
    } catch (error) {
      console.error("Error generating password:", error.message);
      throw error;
    }
  }

  /**
   * Genera las horas de inicio basadas en la fecha.
   * @param {number} begin - Tiempo de inicio en milisegundos.
   * @returns {number} - Horas calculadas.
   */
  static generateBeginHours(begin) {
    const cal = new Date(begin);
    const month = cal.getMonth();
    const day = cal.getDate();
    const hour = cal.getHours();
    // Cálculo de horas acumuladas desde el inicio del año
    return (month * 31 + day - 1) * 24 + hour;
  }

  /**
   * Codifica las horas de inicio sumando el ycode.
   * @param {number} hour - Horas calculadas.
   * @param {string} ycode - Código del año.
   * @returns {number} - Horas codificadas.
   */
  static encodeBegin(hour, ycode) {
    return parseInt(hour) + parseInt(ycode);
  }

  /**
   * Obtiene el valor de tiempo basado en el tipo y parámetros.
   * @param {string} type - Tipo de contraseña.
   * @param {number} begin - Tiempo de inicio.
   * @param {number} end - Tiempo de fin.
   * @param {number} numGenerated - Número generado.
   * @returns {number} - Valor de tiempo calculado.
   */
  static getTimeVal(type, begin, end, numGenerated) {
    let value = -1;
    const hours = this.getHoursBetween(begin, end);

    switch (type) {
      case "PERMANENT":
        value = 557 + (numGenerated % 20);
        break;
      case "ONCE":
        value = 577 + (numGenerated % 200);
        break;
      case "DELETE":
        value = 777;
        break;
      case "WEEKENDREP":
        value = 1000 + hours - 1;
        break;
      case "WORKDAYREP":
        value = 1048 + hours - 1;
        break;
      case "MONDAYREP":
        value = 1072 + hours - 1;
        break;
      case "TUESDAYREP":
        value = 1096 + hours - 1;
        break;
      case "WEDNESDAYREP":
        value = 1120 + hours - 1;
        break;
      case "THURSDAYREP":
        value = 1144 + hours - 1;
        break;
      case "FRIDAYREP":
        value = 1168 + hours - 1;
        break;
      case "SATURDAYREP":
        value = 1192 + hours - 1;
        break;
      case "SUNDAYREP":
        value = 1216 + hours - 1;
        break;
      case "PERIOD":
        value = this.getPeriodTimeVal(begin, end);
        break;
      default:
        value = -1;
        break;
    }
    return value;
  }

  /**
   * Calcula las horas entre dos tiempos.
   * @param {number} begin - Tiempo de inicio.
   * @param {number} end - Tiempo de fin.
   * @returns {number} - Horas calculadas.
   */
  static getHoursBetween(begin, end) {
    return Math.floor((end - begin) / 3600000);
  }

  /**
   * Obtiene el valor de tiempo para contraseñas de tipo PERIOD.
   * @param {number} begin - Tiempo de inicio.
   * @param {number} end - Tiempo de fin.
   * @returns {number} - Valor de tiempo calculado.
   */
  static getPeriodTimeVal(begin, end) {
    const beginTime = new Date(begin);
    const endTime = new Date(end);
    const hours = Math.floor((end - begin) / 3600000);

    if (hours >= 0 && hours <= 360) {
      let value = -1;
      if (beginTime.getMinutes() === 0 && endTime.getMinutes() === 0) {
        value = hours;
      } else if (beginTime.getDay() === endTime.getDay()) {
        if (beginTime.getMinutes() === 0) {
          value = 778 + endTime.getHours() - beginTime.getHours();
        } else if (beginTime.getMinutes() === 30) {
          value = 802 + (endTime.getHours() - beginTime.getHours() - 1) * 2;
          if (endTime.getMinutes() === 30) value++;
        }
      }
      return value;
    }

    if (beginTime.getHours() === endTime.getHours()) {
      const days = Math.floor((end - begin) / (3600000 * 24));
      if (days >= 16 && days <= 180) {
        return 361 + days - 16;
      }
      if (
        beginTime.getDate() === endTime.getDate() ||
        (beginTime.getDate() ===
          new Date(
            beginTime.getFullYear(),
            beginTime.getMonth() + 1,
            0
          ).getDate() &&
          endTime.getDate() ===
            new Date(
              endTime.getFullYear(),
              endTime.getMonth() + 1,
              0
            ).getDate()) ||
        beginTime.getDate() >=
          new Date(endTime.getFullYear(), endTime.getMonth() + 1, 0).getDate()
      ) {
        const months =
          (endTime.getFullYear() - beginTime.getFullYear() - 1) * 12 +
          (12 - beginTime.getMonth()) +
          endTime.getMonth();
        return 526 + months - 6;
      }
    }

    if (hours > 360 && hours <= 8784) {
      return 1240 + hours - 360 - 1;
    }

    return -1;
  }

  /**
   * Encripta la contraseña sumando partes de ella.
   * @param {string} pwd - Contraseña parcial.
   * @returns {string} - Contraseña encriptada.
   */
  static encryptByAdding(pwd) {
    const len = pwd.length;
    let sPwd;

    if (len <= 8) {
      let subStr1 = pwd.substring(0, Math.min(4, len));
      let subStr2 = pwd.substring(Math.min(4, len));

      subStr2 = subStr2.padEnd(4, "0");
      const iPwd = parseInt(subStr1) + parseInt(subStr2);
      sPwd = iPwd.toString().padStart(4, "0");
      if (sPwd.length > 4) {
        sPwd = sPwd.substring(sPwd.length - 4);
      }
      sPwd += pwd.substring(Math.min(4, len));
    } else {
      const subStr1 = pwd.substring(0, 4);
      const subStr2 = pwd.substring(4, 8);
      let subStr3 = pwd.substring(8);

      subStr3 = subStr3.padEnd(4, "0");
      const iPwd = parseInt(subStr1) + parseInt(subStr2) + parseInt(subStr3);
      sPwd = iPwd.toString().padStart(4, "0");
      if (sPwd.length > 4) {
        sPwd = sPwd.substring(sPwd.length - 4);
      }
      sPwd += subStr2 + subStr3;
    }

    return sPwd;
  }

  /**
   * Encripta la contraseña sumando dígitos uno por uno.
   * @param {string} pwd - Contraseña parcial.
   * @returns {string} - Contraseña encriptada.
   */
  static encryptOneByOne(pwd) {
    const pwdInts = [];
    for (let i = 0; i < pwd.length; i++) {
      const currentChar = pwd.charAt(i);

      if (!/\d/.test(currentChar)) {
        throw new Error("Password must contain only digits.");
      }

      const currentDigit = parseInt(currentChar);
      const previousDigit = i > 0 ? pwdInts[i - 1] : 0;
      let sum = currentDigit + previousDigit;

      if (sum >= 10) {
        sum -= 10;
      }

      pwdInts.push(sum);
    }

    return pwdInts.join("");
  }

  /**
   * Agrega el checksum a la contraseña.
   * @param {string} pwd - Contraseña parcial.
   * @param {boolean} isExclusive - Indica si es exclusiva.
   * @returns {string} - Contraseña con checksum.
   */
  static encryptByCheckingSum(pwd, isExclusive) {
    const checkSum = this.getCheckSum(pwd, isExclusive);
    return pwd + checkSum;
  }

  /**
   * Calcula el checksum para la contraseña.
   * @param {string} numStr - Cadena numérica.
   * @param {boolean} isExclusive - Indica si es exclusiva.
   * @returns {number} - Checksum calculado.
   */
  static getCheckSum(numStr, isExclusive) {
    if (!/^\d+$/.test(numStr)) {
      throw new Error("String must contain only digits.");
    }

    const sum = numStr.split("").reduce((acc, curr) => acc + parseInt(curr), 0);
    let checkSum = sum % 10;

    if (isExclusive) {
      checkSum = 0;
    } else if (!isExclusive && checkSum === 0) {
      checkSum = 1;
    }

    return checkSum;
  }

  /**
   * Encripta la contraseña usando operaciones binarias.
   * @param {string} pwd - Contraseña parcial.
   * @returns {string} - Contraseña encriptada.
   */
  static encryptByBinary(pwd) {
    const pwdChars = pwd.split("");

    for (let i = pwdChars.length - 1; i > 0; i--) {
      const digit = parseInt(pwdChars[i]);
      if (isNaN(digit)) {
        throw new Error("Password must contain only digits.");
      }

      const binaryDigits = digit.toString(2).split("").map(Number);

      for (let j = binaryDigits.length - 1; j >= 0; j--) {
        const index = i - (binaryDigits.length - 1 - j) - 1;
        if (index < 0) break;

        const sum = parseInt(pwdChars[index]) + binaryDigits[j];
        pwdChars[index] = (sum % 10).toString();
      }
    }

    return pwdChars.join("");
  }

  /**
   * Encripta la contraseña cambiando posiciones según mcode.
   * @param {string} pwd - Contraseña parcial.
   * @param {string} mcode - Código secreto.
   * @returns {string} - Contraseña encriptada.
   */
  static encryptByChangingPos(pwd, mcode) {
    const pwdLen = pwd.length;

    // Convertir mcode en una lista de posiciones únicas y válidas
    const positions = Array.from(new Set(mcode.split("").map(Number))).filter(
      (pos) => pos >= 0 && pos < pwdLen
    );

    const result = new Array(pwdLen);
    let pwdIndex = 0;

    // Reorganizar los caracteres de pwd según las posiciones en mcode.
    positions.forEach((pos) => {
      result[pos] = pwd.charAt(pwdIndex++);
    });

    // Rellenar los espacios restantes con los caracteres restantes de pwd
    for (let i = 0; i < pwdLen; i++) {
      if (result[i] === undefined) {
        result[i] = pwd.charAt(pwdIndex++);
      }
    }

    return result.join("");
  }

  /**
   * Encripta la contraseña mapeando dígitos a caracteres de mcode.
   * @param {string} pwd - Contraseña parcial.
   * @param {string} mcode - Código secreto.
   * @returns {string} - Contraseña encriptada.
   */
  static encryptByMap(pwd, mcode) {
    if (mcode.length < 10) {
      throw new Error("mcode must be at least 10 characters long.");
    }

    const mcodeChars = mcode.split("");

    return pwd
      .split("")
      .map((c) => {
        const digit = parseInt(c);
        if (isNaN(digit) || digit < 0 || digit > 9) {
          throw new Error("Password must contain only digits from 0 to 9.");
        }
        return mcodeChars[digit];
      })
      .join("");
  }
}
