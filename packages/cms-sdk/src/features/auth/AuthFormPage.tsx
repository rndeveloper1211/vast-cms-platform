
import React, {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';

import {ArrowLeft} from '../../debug/icons';
import {Brand, Copy} from '../../debug/ui';
import {usePalette} from '../../theme/context';
import {useTranslation} from '../../i18n';

export function AuthFormPage({
  brand,
  signup = false,
  onSwitch,
  onBack,
  footerArtwork,
  children,
}: {
  brand: string;
  signup?: boolean;
  onSwitch: () => void;
  onBack: () => void;
  footerArtwork?: ReactNode;
  children: ReactNode;
}) {
  const p = usePalette();
  const {language, setLanguage, t} = useTranslation();
  const {height} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollY = useRef(0);
  const frame = useRef<number | undefined>(undefined);
  const [keyboardOverlap, setKeyboardOverlap] = useState(0);

  const revealFocusedField = useCallback(() => {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const keyboard = Keyboard.metrics();
      const input = TextInput.State.currentlyFocusedInput();
      const viewport = scroll.current?.getNativeScrollRef();
      if (!keyboard || !input || !viewport) return;

      viewport.measureInWindow((_x, top, _width, height) => {
        if (!scroll.current || Keyboard.metrics() !== keyboard) return;
        const bottom = top + height;
        // Some Android windows already resize. Reserve only the part still covered.
        if (Platform.OS === 'android') {
          setKeyboardOverlap(Math.max(0, bottom - keyboard.screenY));
        }
        input.measureInWindow((_left, y, _w, fieldHeight) => {
          if (TextInput.State.currentlyFocusedInput() !== input || Keyboard.metrics() !== keyboard) return;
          const hidden = y + fieldHeight + 16 - Math.min(bottom, keyboard.screenY);
          if (fieldHeight > 0 && hidden > 0) {
            scroll.current?.scrollTo({y: scrollY.current + hidden, animated: false});
          }
        });
      });
    });
  }, []);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', revealFocusedField);
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOverlap(0));
    return () => {
      show.remove();
      hide.remove();
      if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    };
  }, [revealFocusedField]);

  const available = height - insets.top - insets.bottom;

  const bannerHeight = Math.max(
    76,
    Math.min(available * 0.25, 180),
  );

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[local.fill, {backgroundColor: p.primary}]}>

      <SafeAreaView
        edges={['bottom']}
        style={[local.fill, {backgroundColor: p.surface}]}>

        <ScrollView
          ref={scroll}
          onFocus={revealFocusedField}
          onLayout={revealFocusedField}
          onContentSizeChange={revealFocusedField}
          onScroll={event => { scrollY.current = event.nativeEvent.contentOffset.y; }}
          scrollEventThrottle={16}
          style={local.scroll}
          contentContainerStyle={[local.page, {paddingBottom: 24 + keyboardOverlap}]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets={true}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never">

          {/* Header */}
          <View
            style={[
              local.header,
              {
                height: bannerHeight,
                backgroundColor: p.primary,
              },
            ]}>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('auth.back')}
              onPress={onBack}
              style={local.back}>

              <ArrowLeft size={20} color={p.onPrimary} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={language === 'en' ? 'हिंदी में बदलें' : 'Switch to English'}
              onPress={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              style={local.languageButton}>
              <Copy kind="small" style={{color: p.onPrimary}}>
                {language === 'en' ? 'हिंदी' : 'English'}
              </Copy>
            </Pressable>

            <View
              accessible
              accessibilityRole="header"
              accessibilityLabel={brand}
              style={[
                local.brand,
                {backgroundColor: p.surface},
              ]}>

              <Brand name={brand} />
            </View>

            <Copy
              kind="small"
              style={{color: p.onPrimary}}>
              {signup
                ? t('auth.signupSubtitle')
                : t('auth.loginSubtitle')}
            </Copy>
          </View>

          {/* Form Area */}
          <View
            style={[
              local.formArea,
              {backgroundColor: p.primary},
            ]}>

            <View
              style={[
                local.sheet,
                {backgroundColor: p.surface},
              ]}>

              <View style={local.form}>

                {/* Login / Signup Tabs */}
                <View
                  accessibilityRole="tablist"
                  style={[
                    local.segment,
                    {
                      borderColor: p.border,
                      backgroundColor: p.background,
                    },
                  ]}>

                  {[t('auth.loginTab'), t('auth.signupTab')].map((label, index) => {
                    const selected = index === Number(signup);

                    return (
                      <Pressable
                        key={label}
                        accessibilityRole="tab"
                        accessibilityState={{selected}}
                        onPress={selected ? undefined : onSwitch}
                        style={[
                          local.tab,
                          selected && {
                            backgroundColor: p.accent,
                          },
                        ]}>

                        <Copy
                          kind="label"
                          style={{
                            color: selected ? p.onPrimary : p.text,
                          }}>
                          {label}
                        </Copy>
                      </Pressable>
                    );
                  })}
                </View>

                {children}

              </View>
            </View>
          </View>

          {footerArtwork}

        </ScrollView>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  fill: {
    flex: 1,
  },

  scroll: {
    flex: 1,
  },

  page: {
    flexGrow: 1,
  },

  header: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderBottomRightRadius: 72,
  },

  back: {
    position: 'absolute',
    top: 0,
    left: 4,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },

  brand: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },

  formArea: {
    flexGrow: 1,
  },

  sheet: {
    flexGrow: 1,
    borderTopLeftRadius: 72,
    paddingTop: 24,
    paddingBottom: 24,
  },

  form: {
    alignSelf: 'center',
    width: '90%',
    maxWidth: 390,
    gap: 16,
  },

  segment: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 28,
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: 28,
  },
  languageButton: {
    position: 'absolute',
    top: 6,
    right: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    zIndex: 1,
  },
});
