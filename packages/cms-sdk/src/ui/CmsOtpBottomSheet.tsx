import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Keyboard, Modal, Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {usePalette} from '../theme/context';
import {typeStyles, uiRadius, uiSpacing, wScale} from '../theme/ui';

export type CmsOtpBottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  onVerify: (otp: string) => void;
  onResend?: () => void;
  onChangeMobileNumber?: () => void;
  phoneNumber?: string;
  value?: string;
  onChange?: (otp: string) => void;
  otpLength?: number;
  resendSeconds?: number;
  title?: string;
  verifyLabel?: string;
};

export function CmsOtpBottomSheet({
  visible, onClose, onVerify, onResend, onChangeMobileNumber, phoneNumber,
  value, onChange, otpLength = 4, resendSeconds = 30, title = 'Enter OTP',
  verifyLabel = 'Verify & Continue',
}: CmsOtpBottomSheetProps) {
  const p = usePalette();
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [internalValue, setInternalValue] = useState('');
  const [seconds, setSeconds] = useState(resendSeconds);
  const otp = (value ?? internalValue).replace(/\D/g, '').slice(0, Math.max(1, otpLength));
  const length = Math.max(1, Math.floor(otpLength));

  useEffect(() => {
    if (!visible) return;
    setSeconds(resendSeconds);
    setInternalValue('');
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 250);
    return () => clearTimeout(focusTimer);
  }, [visible, resendSeconds]);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setInterval(() => setSeconds(current => Math.max(0, current - 1)), 1000);
    return () => clearInterval(timer);
  }, [seconds]);

  const updateOtp = (next: string) => {
    const clean = next.replace(/\D/g, '').slice(0, length);
    setInternalValue(clean);
    onChange?.(clean);
  };

  const boxes = useMemo(() => Array.from({length}, (_, index) => otp[index] ?? ''), [length, otp]);

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider style={[styles.overlay, {backgroundColor: p.backdrop}]}>
        <Pressable accessibilityLabel="Close OTP sheet" onPress={onClose} style={StyleSheet.absoluteFill} />
        <SafeAreaView edges={['bottom', 'left', 'right']} accessibilityViewIsModal style={[styles.sheet, {backgroundColor: p.surface}]}>
          <View style={[styles.handle, {backgroundColor: p.textMuted}]} />
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
            <Text style={[styles.closeText, {color: p.text}]}>×</Text>
          </Pressable>
          <View style={styles.content}>
            <View style={[styles.securityIcon, {borderColor: p.primary, backgroundColor: p.successBackground}]}>
              <Text style={[styles.check, {color: p.primary}]}>✓</Text>
            </View>
            <Text accessibilityRole="header" style={[typeStyles.title, styles.title, {color: p.text}]}>{title}</Text>
            {!!phoneNumber && <Text style={[typeStyles.body, styles.subtitle, {color: p.textMuted}]}>We have sent a {length}-digit OTP to{`\n`}<Text style={{color: p.text, fontWeight: '700'}}>+91 {phoneNumber}</Text></Text>}
            <Pressable accessibilityLabel="Enter OTP" onPress={() => inputRef.current?.focus()} style={styles.otpRow}>
              {boxes.map((digit, index) => <View key={index} style={[styles.otpBox, {borderColor: index === otp.length ? p.primary : p.border, backgroundColor: p.surface}]}><Text style={[styles.otpText, {color: p.text}]}>{digit}</Text></View>)}
            </Pressable>
            <TextInput ref={inputRef} value={otp} onChangeText={updateOtp} keyboardType="number-pad" textContentType="oneTimeCode" maxLength={length} style={styles.hiddenInput} accessibilityLabel="OTP input" />
            <Pressable disabled={seconds > 0} onPress={() => { setSeconds(resendSeconds); onResend?.(); }} style={styles.resend}>
              <Text style={[typeStyles.body, {color: seconds > 0 ? p.primary : p.accent, fontWeight: '700'}]}>{seconds > 0 ? `◷  Resend OTP in 00:${String(seconds).padStart(2, '0')}` : '↻  Resend OTP'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={otp.length !== length} onPress={() => { Keyboard.dismiss(); onVerify(otp); }} style={[styles.verify, {backgroundColor: otp.length === length ? p.primary : p.border}]}><Text style={[typeStyles.label, {color: otp.length === length ? p.onPrimary : p.textMuted}]}>{verifyLabel}</Text></Pressable>
            {!!onChangeMobileNumber && <Pressable onPress={onChangeMobileNumber} style={styles.change}><Text style={[typeStyles.body, {color: p.accent, textDecorationLine: 'underline'}]}>Change Mobile Number</Text></Pressable>}
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {flex: 1, justifyContent: 'flex-end'},
  sheet: {minHeight: '58%', maxHeight: '88%', borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: uiSpacing.large, paddingTop: 16},
  handle: {alignSelf: 'center', width: wScale(76), height: 6, borderRadius: uiRadius.pill, opacity: 0.65},
  close: {position: 'absolute', right: 18, top: 18, width: 44, height: 44, alignItems: 'center', justifyContent: 'center'},
  closeText: {fontSize: 38, lineHeight: 40, fontWeight: '300'},
  content: {alignItems: 'center', paddingTop: 30},
  securityIcon: {width: 74, height: 74, borderRadius: 18, borderWidth: 3, alignItems: 'center', justifyContent: 'center', marginBottom: 18},
  check: {fontSize: 42, fontWeight: '800'},
  title: {fontSize: wScale(28), lineHeight: wScale(34), marginBottom: 10},
  subtitle: {textAlign: 'center', marginBottom: 22},
  otpRow: {flexDirection: 'row', gap: 10, justifyContent: 'center'},
  otpBox: {width: wScale(52), height: 58, borderWidth: 2, borderRadius: uiRadius.control, alignItems: 'center', justifyContent: 'center'},
  otpText: {fontSize: 24, fontWeight: '700'},
  hiddenInput: {position: 'absolute', width: 1, height: 1, opacity: 0},
  resend: {minHeight: 52, justifyContent: 'center', marginTop: 12, marginBottom: 10},
  verify: {width: '100%', minHeight: 56, borderRadius: uiRadius.control, alignItems: 'center', justifyContent: 'center'},
  change: {minHeight: 56, justifyContent: 'center', alignItems: 'center'},
});
