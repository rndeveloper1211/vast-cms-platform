import React, {useEffect, useRef} from 'react';
import {
  AccessibilityInfo, ActivityIndicator, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import CircleX from 'lucide-react-native/icons/circle-x';
import Clock3 from 'lucide-react-native/icons/clock-3';
import CopyCheck from 'lucide-react-native/icons/copy-check';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import {palettes, type Palette} from '../theme/colors';
import {hScale, typeStyles, uiRadius, uiSpacing, wScale} from '../theme/ui';
import {useTranslation} from '../i18n';

const variants = {
  alert: {icon: CircleAlert, color: 'info', background: 'infoBackground'},
  warning: {icon: TriangleAlert, color: 'warning', background: 'warningBackground'},
  error: {icon: CircleX, color: 'danger', background: 'dangerBackground'},
  pending: {icon: Clock3, color: 'warning', background: 'warningBackground'},
  success: {icon: CircleCheck, color: 'success', background: 'successBackground'},
} as const;

export type CmsAlertVariant = keyof typeof variants;
export type CmsAlertAction = {label: string; onPress: () => void; disabled?: boolean; busy?: boolean};
export type CmsAlertModalProps = {
  variant: CmsAlertVariant;
  title: string;
  message: string;
  visible: boolean;
  amount?: string;
  pendingLabel?: string;
  primaryAction: CmsAlertAction;
  secondaryAction?: CmsAlertAction;
  onDismiss: () => void;
  dismissDisabled?: boolean;
  palette?: Palette;
};

function ModalAction({action, secondary, inRow, palette}: {
  action: CmsAlertAction; secondary?: boolean; inRow: boolean; palette: Palette;
}) {
  const disabled = !!(action.disabled || action.busy);
  const {text} = useTranslation();
  const color = secondary ? palette.text : palette.onPrimary;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={text(action.label)}
      accessibilityState={{disabled, busy: !!action.busy}} disabled={disabled} onPress={action.onPress}
      style={({pressed}) => [
        styles.action,
        inRow && styles.equalWidth,
        {
          backgroundColor: secondary ? palette.surface : palette.primary,
          borderColor: secondary ? palette.border : palette.primary,
          opacity: disabled ? 0.6 : pressed ? 0.82 : 1,
        },
      ]}>
      {action.busy && <ActivityIndicator color={color} />}
      <Text style={[typeStyles.label, styles.actionLabel, {color}]}>{text(action.label)}</Text>
    </Pressable>
  );
}

export function CmsAlertModal({
  variant, title, message, visible, amount, pendingLabel = 'Pending', primaryAction, secondaryAction,
  onDismiss, dismissDisabled = false, palette = palettes.vastNavy,
}: CmsAlertModalProps) {
  const {width, height, fontScale} = useWindowDimensions();
  const {text} = useTranslation();
  const insets = useSafeAreaInsets();
  const titleRef = useRef<React.ElementRef<typeof Text>>(null);
  const {icon: Icon, color, background} = variants[variant];
  const dismiss = () => {
    if (!dismissDisabled) onDismiss();
  };
  const gutter = uiSpacing.large;
  const actionsInRow = !!secondaryAction && width - insets.left - insets.right >= 380 && fontScale < 1.3;

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={dismiss}
      statusBarTranslucent navigationBarTranslucent
      onShow={() => {
        if (titleRef.current) AccessibilityInfo.sendAccessibilityEvent(titleRef.current, 'focus');
      }}>
      <View style={[styles.backdrop, {
        backgroundColor: palette.backdrop,
        paddingTop: insets.top + gutter, paddingBottom: insets.bottom + gutter,
        paddingLeft: insets.left + gutter, paddingRight: insets.right + gutter,
      }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss}
          accessible={false} importantForAccessibility="no-hide-descendants" />
        <View accessibilityViewIsModal onAccessibilityEscape={dismiss}
          style={[styles.dialog, {
            maxHeight: Math.max(0, height - insets.top - insets.bottom - 2 * gutter),
            backgroundColor: palette.surface,
          }]}>
          <ScrollView bounces={false} style={styles.dialogScroll} contentContainerStyle={styles.dialogContent}>
            <View style={[styles.iconCircle, {backgroundColor: palette[background]}]}
              accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Icon size={wScale(30)} color={palette[color]} />
            </View>
            <Text ref={titleRef} accessible accessibilityRole="header" accessibilityLiveRegion="polite"
              style={[typeStyles.section, styles.centeredText, {color: palette.text}]}>{text(title)}</Text>
            <Text style={[typeStyles.body, styles.centeredText, {color: palette.textMuted}]}>{text(message)}</Text>
            {!!amount && <Text style={[typeStyles.title, styles.centeredText, {color: palette.text}]}>{amount}</Text>}
            {variant === 'pending' && (
              <View style={[styles.badge, {backgroundColor: palette[background]}]}>
                <Text style={[typeStyles.small, styles.centeredText, {color: palette[color]}]}>{text(pendingLabel)}</Text>
              </View>
            )}
            <View style={[styles.actions, actionsInRow && styles.actionsRow]}>
              <ModalAction action={primaryAction} inRow={actionsInRow} palette={palette} />
              {secondaryAction && <ModalAction action={secondaryAction} secondary inRow={actionsInRow} palette={palette} />}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export type CmsToastProps = {
  message: string;
  visible: boolean;
  onDismiss: () => void;
  variant?: 'success' | 'copied' | 'error';
  durationMs?: number;
  /** Distance already reserved below the screen, such as an inset or navigation bar. */
  bottomOffset?: number;
  palette?: Palette;
};

export function CmsToast({
  message, visible, onDismiss, variant = 'success', durationMs = 3500,
  bottomOffset, palette = palettes.vastNavy,
}: CmsToastProps) {
  const insets = useSafeAreaInsets();
  const {text} = useTranslation();
  const translatedMessage = text(message);
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = (delay: number) => {
      if (active) timer = setTimeout(() => dismissRef.current(), delay);
    };
    if (Platform.OS === 'android') {
      void AccessibilityInfo.getRecommendedTimeoutMillis(durationMs).then(start, () => start(durationMs));
    } else {
      AccessibilityInfo.announceForAccessibility(translatedMessage);
      start(durationMs);
    }
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [durationMs, translatedMessage, visible]);

  if (!visible) return null;
  const Icon = variant === 'error' ? CircleX : variant === 'copied' ? CopyCheck : CircleCheck;
  return (
    <View pointerEvents="none" style={[styles.toastPosition, {
      bottom: (bottomOffset ?? insets.bottom) + uiSpacing.medium,
      left: insets.left + uiSpacing.medium, right: insets.right + uiSpacing.medium,
    }]}>
      <View accessible accessibilityLabel={translatedMessage} accessibilityLiveRegion="polite"
        style={[styles.toast, {backgroundColor: palette.surface, borderColor: palette.border}]}>
        <Icon size={wScale(22)} color={variant === 'error' ? palette.danger : palette.success} accessible={false} />
        <Text style={[typeStyles.label, styles.toastText, {color: palette.text}]}>{translatedMessage}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  dialog: {width: '100%', maxWidth: wScale(420), borderRadius: uiRadius.card, overflow: 'hidden'},
  dialogScroll: {flexGrow: 0},
  dialogContent: {alignItems: 'center', gap: uiSpacing.medium, padding: uiSpacing.large},
  centeredText: {textAlign: 'center', alignSelf: 'stretch'},
  iconCircle: {width: wScale(60), height: hScale(60), borderRadius: uiRadius.pill, alignItems: 'center', justifyContent: 'center'},
  badge: {borderRadius: uiRadius.pill, paddingHorizontal: uiSpacing.medium, paddingVertical: uiSpacing.small},
  actions: {alignSelf: 'stretch', gap: uiSpacing.small, marginTop: uiSpacing.small},
  actionsRow: {flexDirection: 'row-reverse'},
  action: {
    minHeight: hScale(46), borderWidth: 1, borderRadius: uiRadius.control,
    padding: uiSpacing.medium, gap: uiSpacing.small, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
  },
  equalWidth: {flex: 1, minWidth: 0},
  actionLabel: {flexShrink: 1, textAlign: 'center'},
  toastPosition: {position: 'absolute', zIndex: 2, alignItems: 'center'},
  toast: {
    width: '100%', maxWidth: wScale(420), flexDirection: 'row', alignItems: 'center', gap: uiSpacing.medium,
    padding: uiSpacing.medium, borderRadius: uiRadius.control, borderWidth: StyleSheet.hairlineWidth, elevation: 4,
  },
  toastText: {flex: 1},
});
