
import React, {type ReactNode} from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import {ArrowLeft} from '../../debug/icons';
import {Copy} from '../../debug/ui';
import {VastBrandMark} from '../../branding/VastBrand';
import {usePalette} from '../../theme/context';

export function AuthPage({
  brand,
  back,
  welcome,
  signup,
  children,
}: {
  brand: string;
  back?: () => void;
  welcome?: boolean;
  signup?: boolean;
  children: ReactNode;
}) {
  const p = usePalette();
  const {width, fontScale} = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const compact = width < 380;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[
        styles.safeArea,
        {backgroundColor: p.surface},
      ]}>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        bounces={false}>

        {/* Header */}
        <View
          style={[
            styles.header,
            {
              backgroundColor: p.primary,
              paddingHorizontal: compact ? 20 : 28,
            },
            welcome && styles.welcomeHeader,
          ]}>

          {back && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={back}
              style={styles.backButton}
              hitSlop={8}>

              <ArrowLeft
                size={22}
                color={p.onPrimary}
              />
            </Pressable>
          )}

          <View
            style={[
              styles.brandIcon,
              {
                backgroundColor: p.surface,
                width: welcome ? 64 : 48,
                height: welcome ? 64 : 48,
                borderRadius: welcome ? 18 : 14,
              },
            ]}>

            <VastBrandMark size={welcome ? 38 : 28} />
          </View>

          <View style={styles.headerText}>
            <Copy
              kind={welcome ? 'title' : 'label'}
              style={{color: p.onPrimary}}>
              {brand}
            </Copy>

            <Copy
              kind="small"
              style={[
                styles.subtitle,
                {color: p.onPrimary},
              ]}>
              {welcome
                ? 'Welcome to your business dashboard'
                : signup
                  ? 'Request access for your organization'
                  : 'Sign in to your account'}
            </Copy>
          </View>
        </View>

        {/* Main Content */}
        <View
          style={[
            styles.content,
            {
              paddingHorizontal: compact ? 20 : 28,
              maxWidth: 520,
            },
          ]}>

          <View
            style={[
              styles.card,
              {backgroundColor: p.surface},
            ]}>

            {children}

          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Copy
            kind="small"
            style={{color: p.textMuted}}>
            Secure business management
          </Copy>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  scroll: {
    flex: 1,
  },

  page: {
    flexGrow: 1,
    paddingBottom: 20,
  },

  header: {
    minHeight: 190,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 28,
    gap: 16,
  },

  welcomeHeader: {
    minHeight: 240,
    paddingTop: 36,
  },

  backButton: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },

  brandIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    flex: 1,
    gap: 6,
  },

  subtitle: {
    opacity: 0.85,
  },

  content: {
    width: '100%',
    alignSelf: 'center',
    marginTop: -18,
    flexGrow: 1,
  },

  card: {
    width: '100%',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 18,
  },

  footer: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 8,
  },
});
