import { Alert } from 'react-native';

/** Shows a short message with an OK button. Web uses show-alert.web.ts instead. */
export function showAlert(title: string, message: string) {
  Alert.alert(title, message);
}
