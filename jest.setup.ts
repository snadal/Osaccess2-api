// Jest global setup — runs before each test file, before any module is loaded.
// Ensures the config module's env validation passes in the test environment.
process.env.NODE_ENV = 'development';
