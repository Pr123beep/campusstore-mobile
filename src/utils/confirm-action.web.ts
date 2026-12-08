import type { ConfirmActionOptions } from './confirm-action';

// react-native-web's Alert.alert does nothing, so the browser's own dialog is used on web.
export function confirmAction({ title, message, onConfirm }: ConfirmActionOptions) {
  if (window.confirm(`${title}\n\n${message}`)) {
    onConfirm();
  }
}
