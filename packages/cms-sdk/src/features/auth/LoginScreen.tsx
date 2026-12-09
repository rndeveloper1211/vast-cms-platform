import React, {useState} from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Pressable, View} from 'react-native';
import type {Role} from '../../api/client';
import {Eye, EyeOff} from '../../debug/icons';
import {demoCredentials} from '../../debug/mock';
import {useRuntime} from '../../debug/state';
import {Copy, Notice, useOperation, usePalette} from '../../debug/ui';
import {getLoginLocation} from '../../location';
import {AuthFormPage} from './AuthFormPage';
import {AuthField} from './AuthField';
import {wScale} from '../../theme/ui';
import type {AuthRoutes} from '../../navigation/routes';
import {CmsButton} from '../../ui/CmsButton';
import {styles} from './styles';
import {LoginBottomArtwork} from './LoginBottomArtwork';
import { Lock, Phone } from 'lucide-react-native';

export function LoginScreen({brand, navigation}: NativeStackScreenProps<AuthRoutes, 'SignIn'> & {brand: string}) {
  const p = usePalette();
  const runtime = useRuntime();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const operation = useOperation('Sign-in failed. Try again.');

  function fill(role: Role) {
    const account = demoCredentials[role];
    setMobile(account.mobile);
    setPassword(account.password);
    operation.setError('');
  }

  function submit() {
    if (!/^\d{10}$/.test(mobile) || !password) {
      operation.setError('Enter a 10-digit mobile number and password.');
      return;
    }
    void operation.run(async () => {
      const location = await getLoginLocation();
      const session = await runtime.api.signIn(mobile, password, location);
      setPassword('');
      runtime.signIn(session);
    });
  }

  return (
    <AuthFormPage brand={brand} onBack={navigation.goBack} onSwitch={() => navigation.navigate('RequestAccess')}
      footerArtwork={<LoginBottomArtwork />}>
      <View style={styles.fields}>
        <AuthField label="Mobile number" value={mobile} placeholder="Mobile number (+91)"
          onChangeText={value => setMobile(value.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" maxLength={10} leftIcon={Phone}/>
        <AuthField label="Password" value={password} onChangeText={setPassword} placeholder="Enter password" leftIcon={Lock}
          secureTextEntry={!showPassword} autoCapitalize="none" autoCorrect={false}
          returnKeyType="done" onSubmitEditing={submit}
          trailing={
            <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              onPress={() => setShowPassword(value => !value)} style={styles.eye}>
              {showPassword ? <EyeOff size={wScale(20)} color={p.textMuted} /> : <Eye size={wScale(20)} color={p.textMuted} />}
            </Pressable>
          }
        />
        <Copy kind="small" muted>Your location is sent with your sign-in request.</Copy>
        {!!operation.error && <Notice title={operation.error} error />}
        <CmsButton label="Log in" pill busy={operation.busy} onPress={submit} />
      </View>
      <View style={styles.inline}>
        <Copy kind="small" muted>Try a demo</Copy>
        {(['Distributor', 'RCE'] as const).map(role => (
          <Pressable key={role} disabled={operation.busy} accessibilityRole="button"
            accessibilityLabel={'Use ' + role + ' demo'} onPress={() => fill(role)} style={styles.demoLink}>
            <Copy kind="label" style={{color: p.accent}}>{role}</Copy>
          </Pressable>
        ))}
      </View>
    </AuthFormPage>
  );
}
