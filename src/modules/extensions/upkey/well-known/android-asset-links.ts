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
      ],
    },
  },
];
