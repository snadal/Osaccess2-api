/**
 * Android Digital Asset Links statement for Upkey App Links.
 * Served at GET /.well-known/assetlinks.json (no API envelope).
 *
 * @see https://developers.google.com/digital-asset-links/v1/getting-started
 */
export interface AndroidAssetLinkStatement {
  relation: string[];
  target: {
    namespace: 'android_app';
    package_name: string;
    sha256_cert_fingerprints: string[];
  };
}

export const ANDROID_ASSET_LINKS: AndroidAssetLinkStatement[] = [
  {
    relation: ['delegate_permission/common.handle_all_urls'],
    target: {
      namespace: 'android_app',
      package_name: 'com.omnitecsystems.upkey2',
      sha256_cert_fingerprints: [
        'C6:A8:3C:3D:6F:9E:A3:7A:07:83:43:6F:46:02:59:47:66:C5:C7:61:37:E3:73:53:AF:87:D3:55:C5:3D:70:D9',
        // Clave release local (clave.keystore, alias b4a).
        '71:98:5A:E7:4F:F3:CA:B2:C2:37:56:45:9F:4E:D7:1B:E7:F9:4F:AF:9D:A3:19:A0:7A:9E:D7:10:11:8D:FC:BD',
        // Keystore debug de desarrollo (androiddebugkey).
        '8C:BB:B2:01:7F:79:A2:43:A7:3E:53:7F:76:66:81:1F:F4:D1:BB:FE:75:4F:E7:36:68:4A:47:9A:9D:DB:22:11',
      ],
    },
  },
];
