/**
 * Alert.alert for the website. react-native-web's Alert does nothing, but the app
 * asks for confirmation with it (delete account, remove address, call support...),
 * so this shows the same title / message / buttons in an in-app dialog.
 *
 * Imports react-native-web directly: `react-native` is aliased to a module that
 * re-exports this file.
 */
import React, { useEffect, useState } from 'react';
import { useModalOverlayInset } from '../Utilities/ModalLayout';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native-web';

type AlertButton = {
  text?: string;
  onPress?: (value?: string) => void;
  style?: 'default' | 'cancel' | 'destructive';
};

type AlertOptions = { cancelable?: boolean; onDismiss?: () => void };

type AlertRequest = {
  id: number;
  title: string;
  message?: string;
  buttons: AlertButton[];
  options?: AlertOptions;
};

type Listener = (request: AlertRequest | null) => void;
const listeners = new Set<Listener>();
const queue: AlertRequest[] = [];
let sequence = 0;

const emit = () => listeners.forEach(listener => listener(queue[0] ?? null));

export const Alert = {
  alert(
    title: string,
    message?: string,
    buttons?: AlertButton[],
    options?: AlertOptions,
  ) {
    queue.push({
      id: ++sequence,
      title,
      message,
      buttons: buttons && buttons.length ? buttons : [{ text: 'OK' }],
      options,
    });
    if (listeners.size === 0) {
      // No host mounted (should not happen): fall back to the browser dialog
      const request = queue.shift()!;
      const confirmButton = request.buttons.find(b => b.style !== 'cancel');
      const cancelButton = request.buttons.find(b => b.style === 'cancel');
      const text = [request.title, request.message].filter(Boolean).join('\n\n');
      if (request.buttons.length > 1) {
        (window.confirm(text) ? confirmButton : cancelButton)?.onPress?.();
      } else {
        window.alert(text);
        request.buttons[0]?.onPress?.();
      }
      return;
    }
    emit();
  },
  prompt() {},
};

const close = (button?: AlertButton) => {
  const request = queue.shift();
  emit();
  if (button) {
    button.onPress?.();
  } else {
    request?.options?.onDismiss?.();
  }
};

/** Mount once at the root of the app. */
export const AlertHost = () => {
  const [request, setRequest] = useState<AlertRequest | null>(queue[0] ?? null);
  const overlayInset = useModalOverlayInset(20);

  useEffect(() => {
    listeners.add(setRequest);
    return () => {
      listeners.delete(setRequest);
    };
  }, []);

  if (!request) {
    return null;
  }

  const dismissible =
    request.options?.cancelable ?? request.buttons.some(b => b.style === 'cancel');
  const cancelButton = request.buttons.find(b => b.style === 'cancel');

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => {
        if (dismissible) close(cancelButton);
      }}>
      <Pressable
        style={[styles.overlay, overlayInset]}
        onPress={() => {
          if (dismissible) close(cancelButton);
        }}
        accessibilityRole="none"
      >
        <Pressable style={styles.card} onPress={() => {}} accessibilityRole="alert">
          <Text style={styles.title}>{request.title}</Text>
          {!!request.message && <Text style={styles.message}>{request.message}</Text>}
          <View style={styles.buttons}>
            {request.buttons.map((button, index) => {
              const isCancel = button.style === 'cancel';
              const isDestructive = button.style === 'destructive';
              return (
                <Pressable
                  key={`${request.id}-${index}`}
                  onPress={() => close(button)}
                  style={({ hovered }: any) => [
                    styles.button,
                    isCancel ? styles.cancelButton : styles.primaryButton,
                    isDestructive && styles.destructiveButton,
                    hovered && styles.buttonHovered,
                  ]}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      { color: isCancel ? '#0F172A' : '#FFFFFF' },
                    ]}
                  >
                    {button.text ?? 'OK'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    cursor: 'default',
  } as any,
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    cursor: 'default',
    boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
  } as any,
  title: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 18,
    color: '#0F172A',
    marginBottom: 8,
  },
  message: {
    fontFamily: 'PlusJakartaSans-Regular',
    fontSize: 14,
    lineHeight: 21,
    color: '#64748B',
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 22,
  },
  button: {
    minWidth: 96,
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: { backgroundColor: '#2563EB' },
  destructiveButton: { backgroundColor: '#EF4444' },
  cancelButton: { backgroundColor: '#F1F5F9' },
  buttonHovered: { opacity: 0.88 },
  buttonText: {
    fontFamily: 'PlusJakartaSans-SemiBold',
    fontSize: 14,
  },
});
