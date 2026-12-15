import {productRoles, roleLabel} from '../../auth/roles';
import {useRuntime} from '../../debug/state';
import React, {useState} from 'react';

import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import {Pressable, Text, View} from 'react-native';

import {
  Lock,
  Phone,
  Eye,
  EyeOff,
} from 'lucide-react-native';

import {Copy, usePalette} from '../../debug/ui';

import {useLogin} from '../../hooks/useLogin';

import {AuthFormPage} from './AuthFormPage';
import {AuthField} from './AuthField';
import {LoginBottomArtwork} from './LoginBottomArtwork';

import {wScale} from '../../theme/ui';
import type {AuthRoutes} from '../../navigation/routes';

import {CmsButton} from '../../ui/CmsButton';
import {CmsAlertModal} from '../../ui/CmsFeedback';
import {styles} from './styles';
import {useTranslation} from '../../i18n';

type LoginScreenProps = NativeStackScreenProps<
  AuthRoutes,
  'SignIn'
> & {
  brand: string;
};

export function LoginScreen({
  brand,
  navigation,
}: LoginScreenProps) {
  const p = usePalette();
  const {t} = useTranslation();

  const [showPassword, setShowPassword] = useState(false);

  const {
    username,
    setUsername,
    password,
    setPassword,
    loading,
    error,
    clearError,
    submit,
  } = useLogin();
  const {product} = useRuntime();

  return (
    <AuthFormPage
      brand={brand}
      onBack={navigation.goBack}
      onSwitch={() => navigation.navigate('RequestAccess')}
      footerArtwork={<LoginBottomArtwork />}>

      <View style={styles.fields}>
        <Text style={{color: p.textMuted, textAlign: 'center'}}>{productRoles[product].map(roleLabel).join("  /  ")}</Text>

        <AuthField
          labelKey="auth.phoneOrEmail"
          placeholderKey="auth.phoneOrEmail"
          value={username}
          onChangeText={value => {
            setUsername(value);
            clearError();
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          leftIcon={Phone}
        />

        <AuthField
          labelKey="auth.password"
          placeholderKey="auth.enterPassword"
          value={password}
          onChangeText={value => {
            setPassword(value);
            clearError();
          }}
          leftIcon={Lock}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={() => {
            void submit();
          }}
          trailing={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                showPassword
                  ? t('auth.hidePassword')
                  : t('auth.showPassword')
              }
              onPress={() => {
                setShowPassword(value => !value);
              }}
              style={styles.eye}>

              {showPassword ? (
                <EyeOff
                  size={wScale(20)}
                  color={p.textMuted}
                />
              ) : (
                <Eye
                  size={wScale(20)}
                  color={p.textMuted}
                />
              )}

            </Pressable>
          }
        />

        <Copy kind="small" muted>
          {t('auth.signInProtected')}
        </Copy>

        <CmsButton
          label={t('auth.login')}
          pill
          busy={loading}
          onPress={() => {
            void submit();
          }}
        />

      </View>

      <CmsAlertModal
        visible={!!error}
        variant="error"
        title={error === 'Account is locked.' ? 'Account locked' : 'Login failed'}
        message={error}
        primaryAction={{label: 'OK', onPress: clearError}}
        onDismiss={clearError}
        palette={p}
      />

    </AuthFormPage>
  );
}
