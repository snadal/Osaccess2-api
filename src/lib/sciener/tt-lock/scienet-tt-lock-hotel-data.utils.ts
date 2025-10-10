// Tabla dscrc_table proporcionada
const dscrc_table: number[] = [
  0, 94, -68, -30, 97, 63, -35, -125, -62, -100, 126, 32, -93, -3, 31, 65, -99,
  -61, 33, 127, -4, -94, 64, 30, 95, 1, -29, -67, 62, 96, -126, -36, 35, 7, -97,
  -63, 66, 28, -2, -96, -31, -65, 93, 3, -128, -34, 60, 98, -66, -32, 2, 92,
  -33, -127, 99, 61, 124, 34, -64, -98, 29, 67, -95, -1, 70, 24, -6, -92, 39,
  121, -101, -59, -124, -38, 56, 102, -27, -69, 89, 7, -37, -123, 103, 57, -70,
  -28, 6, 88, 25, 71, -91, -5, 120, 38, -60, -102, 101, 59, -39, -121, 4, 90,
  -72, -26, -89, -7, 27, 69, -58, -104, 122, 36, -8, -90, 68, 26, -103, -57, 37,
  123, 58, 100, -122, -40, 91, 5, -25, -71, -116, -46, 48, 110, -19, -77, 81,
  15, 78, 16, -14, -84, 47, 113, -109, -51, 17, 79, -83, -13, 112, 46, -52,
  -110, -45, -115, 111, 49, -78, -20, 14, 80, -81, -15, 19, 77, -50, -112, 114,
  44, 109, 51, -47, -113, 12, 82, -80, -18, 50, 108, -114, -48, 83, 13, -17,
  -79, -16, -82, 76, 18, -111, -49, 45, 115, -54, -108, 118, 40, -85, -11, 23,
  73, 8, 86, -76, -22, 105, 55, -43, -117, 87, 9, -21, -75, 54, 104, -118, -44,
  -107, -53, 41, 119, -12, -86, 72, 22, -23, -73, 85, 11, -120, -42, 52, 106,
  43, 117, -105, -55, 74, 20, -10, -88, 116, 42, -56, -106, 21, 75, -87, -9,
  -74, -24, 10, 84, -41, -119, 107, 53,
];

/**
 * Clase que representa la información de un hotel.
 */
class ScienerTTLockHotel {
  private hotelNumber: number = 0;
  private icKey: string = '';
  private aesKey: string = '';
  constructor(hotelNumber?: number, icKey?: string, aesKey?: string) {
    if (hotelNumber !== undefined) {
      this.hotelNumber = hotelNumber;
    }
    if (icKey !== undefined) {
      this.icKey = icKey;
    }
    if (aesKey !== undefined) {
      this.aesKey = aesKey;
    }
  }

  /**
   * Crea una nueva instancia de Hotel a partir de los datos codificados.
   * @param {string} hotelData - Datos del hotel codificados en Base64.
   * @returns {Hotel|null} - Nueva instancia de Hotel o null si los datos son inválidos.
   */
  static newInstanceByHotelData(hotelData: string): ScienerTTLockHotel | null {
    // Decodifica la información utilizando decodeScienerPassword
    const scienerDecodedStr = decodeScienerPassword(hotelData);
    // Divide la cadena por comas
    const strArray = scienerDecodedStr.split(',');
    if (strArray.length !== 3) {
      return null;
    }
    // Crea una nueva instancia de Hotel
    const hotel = new ScienerTTLockHotel();
    hotel.setHotelNumber(parseInt(strArray[0]));
    hotel.setIcKey(strArray[1]);
    hotel.setAesKey(strArray[2]);
    return hotel;
  }

  /**
   * Crea una nueva instancia de Hotel a partir de la información codificada del hotel.
   * @param {string} hotelInfo - Información del hotel codificada en Base64.
   * @returns {Hotel} - Nueva instancia de Hotel.
   */
  static newInstanceByHotelInfo(hotelInfo: string): ScienerTTLockHotel {
    // Decodifica la información utilizando decodeScienerPassword
    const scienerDecodedStr = decodeScienerPassword(hotelInfo);
    // Divide la cadena por comas
    const strArray = scienerDecodedStr.split(',');
    // Crea una nueva instancia de Hotel
    const hotel = new ScienerTTLockHotel();
    hotel.setHotelNumber(parseInt(strArray[0]));
    hotel.setIcKey(strArray[1]);
    hotel.setAesKey(strArray[2]);
    return hotel;
  }

  /**
   * Obtiene la información codificada del hotel a partir de datos codificados.
   * @param {string} hotelData - Datos del hotel codificados en Base64.
   * @returns {string} - Información del hotel codificada y en Base64.
   */
  static getHotelInfoFromHotelData(hotelData: string): string {
    const hotel = ScienerTTLockHotel.newInstanceByHotelData(hotelData);
    if (hotel === null) {
      throw new Error('Invalid hotel data');
    }
    return hotel.getHotelInfo();
  }

  /**
   * Obtiene la clave IC del hotel a partir de datos codificados.
   * @param {string} hotelData - Datos del hotel codificados en Base64.
   * @returns {string} - Clave IC del hotel.
   */
  static getIcKeyFromHotelData(hotelData: string): string {
    const hotel = ScienerTTLockHotel.newInstanceByHotelData(hotelData);
    if (hotel === null) {
      throw new Error('Invalid hotel data');
    }
    return hotel.getIcKey();
  }

  /**
   * Genera y retorna la información codificada del hotel.
   * @returns {string} - Información del hotel codificada y en Base64.
   */
  getHotelInfo(): string {
    // Obtiene el tiempo actual en UTC en minutos
    const nowUtc = new Date(
      Date.UTC(
        new Date().getUTCFullYear(),
        new Date().getUTCMonth(),
        new Date().getUTCDate(),
        new Date().getUTCHours(),
        new Date().getUTCMinutes(),
        new Date().getUTCSeconds(),
        new Date().getUTCMilliseconds(),
      ),
    );
    const utcMinutes = Math.floor(nowUtc.getTime() / 60000);
    // Crea la cadena con la información del hotel
    const hotelInfoStr = `${this.hotelNumber},${this.icKey},${this.aesKey},${utcMinutes}`;
    // Codifica y retorna la información
    return encodeScienerPassword(hotelInfoStr);
  }

  /**
   * Genera y retorna los datos codificados del hotel.
   * @returns {string} - Datos del hotel codificados y en Base64.
   */
  getHotelData(): string {
    const hotelDataStr = `${this.hotelNumber},${this.icKey},${this.aesKey}`;
    return encodeScienerPassword(hotelDataStr);
  }

  // Métodos para establecer propiedades (setters)
  setHotelNumber(number: number): void {
    this.hotelNumber = number;
  }
  setIcKey(icKey: string): void {
    this.icKey = icKey;
  }
  setAesKey(aesKey: string): void {
    this.aesKey = aesKey;
  }

  // Métodos para obtener propiedades (getters)
  getHotelNumber(): number {
    return this.hotelNumber;
  }
  getIcKey(): string {
    return this.icKey;
  }
  getAesKey(): string {
    return this.aesKey;
  }
}

/**
 * Codifica la cadena utilizando el método específico de Sciener.
 * @param {string} data - Cadena de datos a codificar.
 * @returns {string} - Cadena codificada en Base64.
 */
function encodeScienerPassword(data: string): string {
  // Codifica la cadena compartida
  const encodedStr = encodeSharedKeyValue(data);
  // Convierte la cadena resultante a Base64
  return Buffer.from(encodedStr).toString('base64');
}

/**
 * Decodifica una cadena codificada con encodeScienerPassword.
 * @param {string} data - Cadena codificada en Base64.
 * @returns {string} - Cadena decodificada original.
 */
function decodeScienerPassword(data: string): string {
  // Decodifica la cadena de Base64
  const decodedBase64 = Buffer.from(data, 'base64').toString('utf8');
  // Decodifica la cadena compartida
  return decodeSharedKeyValue(decodedBase64);
}

/**
 * Convierte la cadena en un array de bytes codificados y los une en una cadena.
 * @param {string} str - Cadena a codificar.
 * @returns {string} - Cadena de bytes codificados separados por comas.
 */
function encodeSharedKeyValue(str: string): string {
  // Convierte la cadena en bytes y los codifica
  const source = encodePassword(Buffer.from(str, 'utf8'));
  // Convierte cada byte a su representación decimal y los une con comas
  return source.map(byte => byte.toString()).join(',');
}

/**
 * Decodifica una cadena codificada por encodeSharedKeyValue.
 * @param {string} str - Cadena codificada.
 * @returns {string} - Cadena original decodificada.
 */
function decodeSharedKeyValue(str: string): string {
  // Convierte la cadena de números separados por comas a un array de bytes
  const byteArray = str.split(',').map(numStr => parseInt(numStr));
  // Decodifica los bytes
  const sourceBytes = decodePassword(byteArray);
  // Convierte los bytes a una cadena y la retorna
  return Buffer.from(sourceBytes).toString('utf8');
}

/**
 * Codifica los bytes utilizando operaciones XOR y una tabla de valores.
 * @param {Buffer} sourceBytes - Bytes originales a codificar.
 * @returns {number[]} - Array de bytes codificados.
 */
function encodePassword(sourceBytes: Buffer): number[] {
  // Crea una copia de los bytes de origen
  const tempBytes = Buffer.from(sourceBytes);
  let encrypt: number;

  // Genera un número aleatorio entre 1 y 127
  do {
    encrypt = Math.floor(Math.random() * 128);
  } while (encrypt === 0);

  // Aplica operaciones XOR a cada byte
  for (let i = 0; i < tempBytes.length; i++) {
    tempBytes[i] ^= encrypt;
    tempBytes[i] ^= dscrc_table[tempBytes.length % 256];
  }

  // Agrega el byte 'encrypt' al final del array
  const resultArray = Buffer.concat([tempBytes, Buffer.from([encrypt])]);
  // Retorna el array de bytes como números
  return Array.from(resultArray);
}

/**
 * Decodifica los bytes que fueron codificados con encodePassword.
 * @param {number[]} sourceBytes - Array de bytes codificados.
 * @returns {Buffer} - Buffer de bytes originales decodificados.
 */
function decodePassword(sourceBytes: number[]): Buffer {
  const size = sourceBytes.length;
  // El último byte es el valor 'encrypt' utilizado en la codificación
  const encrypt = sourceBytes[size - 1];
  // Crea un buffer con los bytes codificados sin el último byte
  const tempBytes = Buffer.from(sourceBytes.slice(0, size - 1));

  // Aplica las operaciones inversas de XOR
  for (let i = 0; i < tempBytes.length; i++) {
    tempBytes[i] ^= dscrc_table[tempBytes.length % 256];
    tempBytes[i] ^= encrypt;
  }

  // Retorna el buffer decodificado
  return tempBytes;
}

// Ejemplo de uso:

// Datos del hotel codificados (ejemplo)
const _encodedHotelInfo: string =
  'LTU0LC02MCwtNTIsLTUxLC00OCwtNTIsLTk5LC0xMDMsLTUzLC01NCwtOTgsLTUyLC0xMDIsLTU2LC0xMDQsLTk3LC01MSwtNDgsLTYwLC0xMDIsLTYwLC05OSwtNTAsLTUyLC0xMDQsLTk3LC02MCwtNTAsLTEwMywtOTgsLTEwMiwtNTAsLTYwLC0xMDIsLTUwLC01MCwtNTksLTk4LC01OSwtNTQsLTk4LC00OSwtNTUsLTk3LC00OSwtMTA0LC0xMDIsLTU5LC05OCwtNTMsLTQ4LC01MCwtNTksLTUxLC00OSwtNTMsLTUzLC01NSwtNTIsOTg'; // Esto es '123,icKeyExample,aesKeyExample,DateUTCasMinutes' en Base64

const _encodedHotelData: string =
  'OTAsODUsOTMsODUsNjQsOTAsMTUsOTEsMTAsMTAsOTEsMTQsODgsODgsODgsOCwxMyw2NCwxMCw4LDkyLDk0LDkzLDEzLDkyLDkxLDg0LDgsOTQsMTQsMTMsMTAsOTAsOTIsOTEsMTUsMTAsOTEsODUsOTMsOTEsOTAsOTQsMTQsODUsOTQsOSw5Myw5Miw5MSwxMTA='; // Esto es '123,icKeyExample,aesKeyExample' en Base64

/* try {
  console.log('----------------------------------------');
  console.log('New Instance by Hotel Info:');
  const hotel = Hotel.newInstanceByHotelInfo(encodedHotelInfo);
  console.log('Hotel Number:', hotel.getHotelNumber());
  console.log('IC Key:', hotel.getIcKey());
  console.log('AES Key:', hotel.getAesKey());
  const hotelDataEncoded = hotel.getHotelData();
  console.log('Hotel Data:', hotelDataEncoded);
  const hotelInfoEncoded = hotel.getHotelInfo();
  console.log('Hotel Info Encoded:', hotelInfoEncoded);

  // Uso de los métodos estáticos actualizados
  console.log('----------------------------------------');
  console.log('New Instance by Hotel Data:');
  const newHotel = Hotel.newInstanceByHotelData(encodedHotelData);
  if (newHotel) {
    console.log('Hotel Number:', newHotel.getHotelNumber());
    console.log('IC Key:', newHotel.getIcKey());
    console.log('AES Key:', newHotel.getAesKey());
    const newHotelDataEncoded = newHotel.getHotelData();
    console.log('Hotel Data:', newHotelDataEncoded);
    const newHotelInfoEncoded = newHotel.getHotelInfo();
    console.log('Hotel Info Encoded:', newHotelInfoEncoded);

    // Ejemplo de uso de los métodos estáticos
    console.log('Hotel Info from Hotel Data:', Hotel.getHotelInfoFromHotelData(encodedHotelData));
    console.log('IC Key from Hotel Data:', Hotel.getIcKeyFromHotelData(encodedHotelData));
  }
} catch (error) {
  console.error((error as Error).message);
} */

/*
Notas:
  - La clase Hotel representa la información de un hotel.
  - La información del hotel se compone de un número de hotel, una clave IC y una clave AES.
  - La información del hotel se codifica en Base64.
  - La hora que marca el hotelInfo es en minutos basado en UTC. Para obtener en formato UTC debe multiplicarse por 60000.
  */

// Exportar las funciones y clases para uso en otros módulos
export {
  decodePassword,
  decodeScienerPassword,
  decodeSharedKeyValue,
  encodePassword,
  encodeScienerPassword,
  encodeSharedKeyValue,
  ScienerTTLockHotel,
};
