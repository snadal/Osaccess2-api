export const MASTER_ACCESS_PROFILE_NAME = 'Master Access';

/** Default ACR122 USB encoder used in tenant seed and post-remigration ensure. */
export const SEED_CARD_READER = {
  name: 'Card Reader ACR122',
  type: 'USB',
  url: 'http://localhost:8080',
  isACR: true,
} as const;
