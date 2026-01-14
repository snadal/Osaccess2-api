// Test configuration
const BASE_URL = process.env.API_URL || 'http://localhost:56220';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'root@omnitecsystems.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '75G9CT6V'; // 'GGDPQYN9';
const TENANT_ID = process.env.TENANT_ID || 'danielbarreto';

module.exports = {
  BASE_URL,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  TENANT_ID,
};
