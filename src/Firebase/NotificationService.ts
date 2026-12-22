/**
 * Push notifications are a phone feature (Firebase Cloud Messaging). The website has
 * no FCM token: login sends none, and the Notifications screen is built from the
 * user's orders (Services/NotificationService.ts), refreshed while the site is open.
 */
export const getFCMToken = async (): Promise<string | null> => null;

/** Token for user-auth / verify-otp request bodies: none on the web. */
export const getFCMTokenForRequest = async (): Promise<string | undefined> =>
  undefined;

export const syncFcmToken = async (_knownToken?: string) => {};

export const initializeNotifications = () => () => {};
