// app.js
const LockUtils = require("./utils/LockUtils");

const lockData = {
  uid: 123,
  lockName: "TestLock",
  lockKey: "secretkey12345678",
  lockMac: "00:11:22:33:44:55",
  lockFlagPos: 0,
  adminPwd: "123456",
  aesKeyStr: "abcdef1234567890",
  lockVersion: "1.0",
  startDate: Date.now(),
  endDate: Date.now() + 1000000,
  timezoneRawOffSet: 0,
  specialValue: 0x10000,
};

try {
  const encodedData = LockUtils.getLockData(lockData);
  console.log("Datos de cerradura codificados:", encodedData);

  const decodedData = LockUtils.decodeLockData(encodedData);
  console.log("Datos de cerradura decodificados:", decodedData);
} catch (error) {
  console.error("Error:", error.message);
}

console.log("-----------------------------------");

// Uso con datos codificados reales
const lockDataEncoded =
  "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";

try {
  const decodedData = LockUtils.decodeLockData(lockDataEncoded);
  console.log("Datos REALES de cerradura decodificados:", decodedData);
} catch (error) {
  console.error("Error:", error.message);
}
