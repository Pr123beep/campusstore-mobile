// react-native-web's Alert.alert does nothing, so the browser's own dialog is used on web.
export function showAlert(title: string, message: string) {
  window.alert(`${title}\n\n${message}`);
}
