import { Alert } from 'react-native';

export type ConfirmActionOptions = {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
};

/** Asks before a destructive action. Web uses confirm-action.web.ts instead. */
export function confirmAction({ title, message, confirmLabel, onConfirm }: ConfirmActionOptions) {
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
