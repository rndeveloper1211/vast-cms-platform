import React, {useEffect, useRef, type ReactNode} from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import {BadgeCheck, Loader2, Send, type LucideIcon} from 'lucide-react-native';
import {usePalette} from '../../theme/context';
import { hScale } from '../../theme/ui';
import {useTranslation, type TranslationKey} from '../../i18n';

export type AuthFieldAction = 'send' | 'verify' | 'loading';

export type AuthFieldProps = TextInputProps & {
  label?: string;
  labelKey?: TranslationKey;
  placeholderKey?: TranslationKey;
  /** Input ke left mein koi bhi lucide icon, e.g. Phone, User, Building2 */
  leftIcon?: LucideIcon;
  /** Right side ka custom lucide icon (agar rightAction na ho) */
  rightIcon?: LucideIcon;
  /** Ready-made right action: send / verify / loading */
  rightAction?: AuthFieldAction;
  /** Right icon/action par tap. Loading state mein ignore hota hai */
  onRightPress?: () => void;
  /** Right icon ka accessibility label (default action ke hisaab se) */
  rightLabel?: string;
  /** Purana custom trailing node, abhi bhi chalega */
  trailing?: ReactNode;
};

const ICON_SIZE = 20;

const ACTION_ICON: Record<AuthFieldAction, LucideIcon> = {
  send: Send,
  verify: BadgeCheck,
  loading: Loader2,
};

const ACTION_LABEL: Record<AuthFieldAction, string> = {
  send: 'Send OTP',
  verify: 'Verify',
  loading: 'Loading',
};

function Spinner({color}: {color: string}) {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [rotation]);

  const rotate = rotation.interpolate({inputRange: [0, 1], outputRange: ['0deg', '360deg']});

  return (
    <Animated.View style={{transform: [{rotate}]}}>
      <Loader2 size={ICON_SIZE} color={color} />
    </Animated.View>
  );
}

export function AuthField({
  label,
  labelKey,
  placeholderKey,
  leftIcon: LeftIcon,
  rightIcon,
  rightAction,
  onRightPress,
  rightLabel,
  trailing,
  ...props
}: AuthFieldProps) {
  const p = usePalette();
  const {t, text} = useTranslation();
  const translatedLabel = labelKey ? t(labelKey) : text(label ?? '');

  const loading = rightAction === 'loading';
  const RightIcon = rightAction ? ACTION_ICON[rightAction] : rightIcon;
  const rightColor = loading ? p.textMuted : p.primary;
  const pressable = !!onRightPress && !loading;

  const renderRight = () => {
    if (!RightIcon) {
      return trailing ?? null;
    }
    const icon = loading ? <Spinner color={rightColor} /> : <RightIcon size={ICON_SIZE} color={rightColor} />;

    if (!pressable) {
      return <View style={styles.right} accessible={loading} accessibilityLabel={loading ? ACTION_LABEL.loading : undefined}>{icon}</View>;
    }
    return (
      <Pressable
        onPress={onRightPress}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={rightLabel ?? (rightAction ? ACTION_LABEL[rightAction] : 'Action')}
        style={({pressed}) => [styles.right, pressed && styles.pressed]}>
        {icon}
      </Pressable>
    );
  };

  return (
    <View style={[styles.field, {backgroundColor: p.background, borderColor: p.border}]}>
      {LeftIcon ? (
        <View style={styles.left} importantForAccessibility="no-hide-descendants">
          <LeftIcon size={ICON_SIZE} color={p.textMuted} />
        </View>
      ) : null}

      <TextInput
        {...props}
        placeholder={placeholderKey ? t(placeholderKey) : props.placeholder ? text(props.placeholder) : props.placeholder}
        accessibilityLabel={translatedLabel}
        placeholderTextColor={p.textMuted}
        selectionColor={p.accent}
        style={[styles.input, {color: p.text}]}
      />

      {renderRight()}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: hScale(46),
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 24,
    paddingHorizontal: hScale(16),
  },
  input: {flex: 1, minWidth: 0, paddingVertical: hScale(9), fontSize: 16},
  left: {marginRight: hScale(10)},
  right: {marginLeft: hScale(10), alignItems: 'center', justifyContent: 'center'},
  pressed: {opacity: 0.5},
});
