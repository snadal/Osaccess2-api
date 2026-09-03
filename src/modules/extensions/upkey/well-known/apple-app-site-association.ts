/**
 * Apple App Site Association for Upkey Universal Links.
 * Served at GET /.well-known/apple-app-site-association (no API envelope).
 *
 * @see https://developer.apple.com/documentation/xcode/supporting-associated-domains
 */
export interface AppleAppSiteAssociation {
  applinks: {
    apps: string[];
    details: Array<{
      appID: string;
      paths: string[];
    }>;
  };
}

export const APPLE_APP_SITE_ASSOCIATION: AppleAppSiteAssociation = {
  applinks: {
    apps: [],
    details: [
      {
        appID: 'DG4T69Q983.com.omnitecsystems.upkey2',
        paths: ['/upkey/hotel/*'],
      },
    ],
  },
};
