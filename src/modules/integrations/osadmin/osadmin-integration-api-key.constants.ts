import { OSADMIN_INTEGRATION_API_KEY } from 'src/config';

/** Shared with OSAdmin (`OSADMIN_INTEGRATION_API_KEY` in both .env files). */
export const OSADMIN_INTEGRATION_API_KEY_HEADER = 'x-osadmin-api-key';

export function osadminIntegrationRequestHeaders(): Record<string, string> {
  return { [OSADMIN_INTEGRATION_API_KEY_HEADER]: OSADMIN_INTEGRATION_API_KEY };
}
