/**
 * `react-native` for the website: everything comes from react-native-web, except
 * Alert, which is a no-op there. The app uses Alert.alert for confirmations
 * (delete account, remove address...), so it gets a real in-app dialog.
 */
export * from 'react-native-web';
export { Alert } from '../Alert';
