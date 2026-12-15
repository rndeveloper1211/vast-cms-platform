
import React, {useState} from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {View} from 'react-native';

import {productRoles, roleLabel, type AppRole} from '../../auth/roles';
import {useRuntime} from '../../debug/state';
import {Copy, Notice, useOperation} from '../../debug/ui';
import {AuthField} from './AuthField';
import {CmsRadioButton} from '../../ui/CmsSelection';
import type {AuthRoutes} from '../../navigation/routes';
import {CmsButton} from '../../ui/CmsButton';
import {AuthFormPage} from './AuthFormPage';
import {styles} from './styles';
import { CmsOtpBottomSheet } from '../../ui/CmsOtpBottomSheet';
import { Check, Fingerprint, IdCard, Mail, Phone, Send } from 'lucide-react-native';
import { LoginBottomArtwork } from './LoginBottomArtwork';
import {useTranslation} from '../../i18n';

export function RequestAccessScreen({
  brand,
  navigation,
}: NativeStackScreenProps<AuthRoutes, 'RequestAccess'> & {
  brand: string;
}) {
  const runtime = useRuntime();
  const {t} = useTranslation();

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [aadharNo, setAadharNo] = useState('');
  const [panNo, setPanNo] = useState('');
  const [organizationCode, setOrganizationCode] = useState('');
  const roles = productRoles[runtime.product];
  const [role, setRole] = useState<AppRole>(roles[0]);
const [showOtp,setShowOtp] = useState(true);
  const operation = useOperation(
    'Could not submit your request. Try again.',
  );

  function submit() {
    if (
      !fullName.trim() ||
      !/^\d{10}$/.test(mobile) ||
      !organizationCode.trim()
    ) {
      operation.setError(
        'Enter your name, 10-digit mobile number, and organization code.',
      );
      return;
    }

    if (!/^\d{12}$/.test(aadharNo)) {
      operation.setError(
        'Enter a valid 12-digit Aadhar number.',
      );
      return;
    }

    if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(panNo)) {
      operation.setError(
        'Enter a valid PAN number (e.g. ABCDE1234F).',
      );
      return;
    }

    void operation.run(async () => {
      const {reference} = await runtime.api.requestAccess({
        fullName: fullName.trim(),
        mobile,
        organizationCode: organizationCode.trim(),
        role,
      });

      navigation.replace('RequestSubmitted', {reference});
    });
  }

  

  function handleVerify(otp: string): void {
    throw new Error('Function not implemented.');
  }

  return (
    <AuthFormPage
      brand={brand}
      signup
      onBack={navigation.goBack}
      onSwitch={() => navigation.popTo('SignIn')}
      
        footerArtwork={<LoginBottomArtwork />}
      >

      <View style={styles.fields}>

        <AuthField
        leftIcon={IdCard}
          labelKey="auth.fullName"
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
          placeholderKey="auth.fullName"
          maxLength={80}
        />

        <AuthField
          leftIcon={Phone}
          labelKey="auth.mobileNumber"
          value={mobile}
          placeholderKey="auth.mobilePlaceholder"
          onChangeText={value =>
            setMobile(value.replace(/\D/g, '').slice(0, 10))
          }
          rightIcon={Check}
          keyboardType="phone-pad"
          maxLength={10}
        />

        <AuthField labelKey="auth.email" placeholderKey="auth.emailPlaceholder" leftIcon={Mail} keyboardType="email-address"/>

        <AuthField
        leftIcon={Fingerprint}
          labelKey="auth.aadhar"
          value={aadharNo}
          onChangeText={value =>
            setAadharNo(value.replace(/\D/g, '').slice(0, 12))
          }
          keyboardType="number-pad"
          placeholderKey="auth.aadhar"
          maxLength={12}
        />

        <AuthField
        leftIcon={IdCard}
          labelKey="auth.pan"
          value={panNo}
          onChangeText={value =>
            setPanNo(
              value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
            )
          }
          autoCapitalize="characters"
          autoCorrect={false}
          placeholderKey="auth.pan"
          maxLength={10}
        />

        {/* Organization Code */}

        <AuthField
          label="Organization code"
          value={organizationCode}
          onChangeText={setOrganizationCode}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="Organization code"
          maxLength={40}
        />

        {/* Role Selection */}

        <View style={styles.roleGroup}>
          <Copy kind="label">
            Requested role
          </Copy>

          <View
            accessibilityRole="radiogroup"
            style={styles.roleOptions}>

            {roles.map(option => (
              <View key={option} style={styles.role}>
                <CmsRadioButton
                  label={roleLabel(option)}
                  selected={role === option}
                  onPress={() => setRole(option)}
                />
              </View>
            ))}

          </View>
        </View>

        {!!operation.error && (
          <Notice title={operation.error} error />
        )}

        <CmsButton
          label={t('auth.submitRequest')}
          pill
          busy={operation.busy}
          onPress={submit}
        />
{/* <CmsOtpBottomSheet
  visible={true}
  onClose={() => setShowOtp(false)}
  onVerify={handleVerify}
/> */}
      </View>
    </AuthFormPage>
  );
}
