
import React, {useState} from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {View} from 'react-native';

import type {Role} from '../../api/client';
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

export function RequestAccessScreen({
  brand,
  navigation,
}: NativeStackScreenProps<AuthRoutes, 'RequestAccess'> & {
  brand: string;
}) {
  const runtime = useRuntime();

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [aadharNo, setAadharNo] = useState('');
  const [panNo, setPanNo] = useState('');
  const [organizationCode, setOrganizationCode] = useState('');
  const [role, setRole] = useState<Role>('Distributor');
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
          label="Full name"
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
          placeholder="Full name"
          maxLength={80}
        />

        <AuthField
          leftIcon={Phone}
          label="Mobile number"
          value={mobile}
          placeholder="Mobile number (+91)"
          onChangeText={value =>
            setMobile(value.replace(/\D/g, '').slice(0, 10))
          }
          rightIcon={Check}
          keyboardType="phone-pad"
          maxLength={10}
        />

        <AuthField label='Email' leftIcon={Mail} placeholder='Email Id' keyboardType='email-address'/>

        <AuthField
        leftIcon={Fingerprint}
          label="Aadhar No"
          value={aadharNo}
          onChangeText={value =>
            setAadharNo(value.replace(/\D/g, '').slice(0, 12))
          }
          keyboardType="number-pad"
          placeholder="Aadhar No"
          maxLength={12}
        />

        <AuthField
        leftIcon={IdCard}
          label="PAN No"
          value={panNo}
          onChangeText={value =>
            setPanNo(
              value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
            )
          }
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="PAN No"
          maxLength={10}
        />

        {/* Organization Code */}

        {/* <AuthField
          label="Organization code"
          value={organizationCode}
          onChangeText={setOrganizationCode}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="Organization code"
          maxLength={40}
        /> */}

        {/* Role Selection */}

        {/* <View style={styles.roleGroup}>
          <Copy kind="label">
            Requested role
          </Copy>

          <View
            accessibilityRole="radiogroup"
            style={styles.roleOptions}>

            {(['Distributor', 'RCE'] as const).map(option => (
              <View key={option} style={styles.role}>
                <CmsRadioButton
                  label={option}
                  selected={role === option}
                  onPress={() => setRole(option)}
                />
              </View>
            ))}

          </View>
        </View> */}

        {!!operation.error && (
          <Notice title={operation.error} error />
        )}

        <CmsButton
          label="Submit request"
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
