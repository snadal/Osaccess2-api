/** Legacy synthetic principal (no longer set on `request.user` when JWT is required). */
export const UPKEY_INTEGRATION_USER = {
  authType: 'upkey' as const,
  name: 'Upkey Integration',
  hasUpkeyAccount: true,
  hasOSAccessAccount: false,
};
