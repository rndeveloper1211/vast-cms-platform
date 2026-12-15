import React, {useEffect, useState} from 'react';
import {Pressable, View} from 'react-native';
import {Action, Card, Copy, Panel, SectionHeading, usePalette} from '../../../debug/ui';
import {AuthField} from '../../auth/AuthField';
import {
  Bike,
  Building2,
  BriefcaseBusiness,
  Car,
  Check,
  CreditCard,
  FileText,
  Fingerprint,
  GraduationCap,
  HeartPulse,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  UserRound,
  UsersRound,
} from 'lucide-react-native';
import {CmsAlertModal} from '../../../ui/CmsFeedback';
import {CmsStepIndicator} from '../../../ui/CmsStepIndicator';
import {CmsRadioButton} from '../../../ui/CmsSelection';
import {useCms, useRuntime} from '../../../debug/state';
import type {CeProfile} from '../../../api/ceApi';
import {CeLocationBottomSheet, type LocationMode, type LocationOption} from '../components/CeLocationBottomSheet';
import VwiLogoAnimation from '../components/VwiLogoAnimation';
import {CeDocumentsAppBarAction} from '../components/CeDocumentsAppBarAction';
import {useProfileApproval} from '../hooks/useProfileApproval';
import {CmsAppBar} from '../../../ui/CmsAppBar';
import {useNavigation} from '@react-navigation/native';
import {apiErrorMessage} from '../../../api/client';

const steps = ['Personal', 'Reference', 'Emergency', 'Vehicle', 'KYC', 'Education', 'Work'];
type Key = keyof CeProfile;
type Form = Record<Key, string>;

const groups: Array<Array<{key: Key; label: string; required?: boolean; keyboardType?: 'default' | 'phone-pad' | 'numeric'}>> = [
  [
    {key: 'name', label: 'Name', required: true},
    {key: 'mobile', label: 'Mobile', required: true, keyboardType: 'phone-pad'},
    {key: 'email', label: 'Email', required: true},
    {key: 'address', label: 'Address', required: true},
    {key: 'city', label: 'City', required: true},
    {key: 'stateId', label: 'State ID', required: true, keyboardType: 'numeric'},
    {key: 'districtId', label: 'District ID', required: true, keyboardType: 'numeric'},
    {key: 'pinCode', label: 'PIN code', required: true, keyboardType: 'numeric'},
  ],
  [
    {key: 'referenceName', label: 'Reference name', required: true},
    {key: 'referenceMobile', label: 'Reference mobile', required: true, keyboardType: 'phone-pad'},
    {key: 'referenceEmail', label: 'Reference email', required: true},
    {key: 'referenceRelation', label: 'Relation', required: true},
    {key: 'referenceAddress', label: 'Address', required: true},
  ],
  [
    {key: 'emergencyContactName', label: 'Contact name', required: true},
    {key: 'emergencyContactMobile', label: 'Contact mobile', required: true, keyboardType: 'phone-pad'},
    {key: 'emergencyContactRelation', label: 'Relation', required: true},
    {key: 'emergencyContactAddress', label: 'Address', required: true},
  ],
  [
    {key: 'vehicleType', label: 'Vehicle type', required: true},
    {key: 'vehicleNumber', label: 'Vehicle number', required: true},
  ],
  [
    {key: 'aadhaarNumber', label: 'Aadhaar number', required: true, keyboardType: 'numeric'},
    {key: 'panNumber', label: 'PAN number', required: true},
    {key: 'otherDocumentName', label: 'Other document name'},
    {key: 'otherDocumentNumber', label: 'Other document number'},
    {key: 'civilScore', label: 'Civil score', required: true},
  ],
  [
    {key: 'educationQualification', label: 'Qualification', required: true},
    {key: 'educationInstitute', label: 'Institute', required: true},
    {key: 'educationYear', label: 'Year', required: true, keyboardType: 'numeric'},
  ],
  [
    {key: 'workExperienceType', label: 'Experience type', required: true},
    {key: 'previousCompany', label: 'Previous company'},
    {key: 'previousDesignation', label: 'Previous designation'},
    {key: 'experienceYears', label: 'Experience years', keyboardType: 'numeric'},
  ],
];

const blank = (name = '', aadhaarNumber = '', panNumber = ''): Form => ({
  name,
  mobile: '',
  email: '',
  address: '',
  city: '',
  stateId: '',
  districtId: '',
  pinCode: '',
  referenceName: '',
  referenceMobile: '',
  referenceEmail: '',
  referenceRelation: '',
  referenceAddress: '',
  emergencyContactName: '',
  emergencyContactMobile: '',
  emergencyContactRelation: '',
  emergencyContactAddress: '',
  vehicleType: '',
  vehicleNumber: '',
  aadhaarNumber,
  panNumber,
  otherDocumentName: '',
  otherDocumentNumber: '',
  civilScore: '',
  educationQualification: '',
  educationInstitute: '',
  educationYear: '',
  workExperienceType: '',
  previousCompany: '',
  previousDesignation: '',
  experienceYears: '',
});

const icons: Partial<Record<Key, typeof UserRound>> = {
  name: UserRound,
  mobile: Phone,
  email: Mail,
  address: MapPin,
  city: Building2,
  stateId: MapPin,
  districtId: MapPin,
  pinCode: MapPin,
  referenceName: UsersRound,
  referenceMobile: Phone,
  referenceEmail: Mail,
  referenceRelation: UsersRound,
  referenceAddress: MapPin,
  emergencyContactName: HeartPulse,
  emergencyContactMobile: Phone,
  emergencyContactRelation: HeartPulse,
  emergencyContactAddress: MapPin,
  vehicleType: Car,
  vehicleNumber: Car,
  aadhaarNumber: Fingerprint,
  panNumber: CreditCard,
  otherDocumentName: FileText,
  otherDocumentNumber: FileText,
  civilScore: FileText,
  educationQualification: GraduationCap,
  educationInstitute: Building2,
  educationYear: GraduationCap,
  workExperienceType: BriefcaseBusiness,
  previousCompany: Building2,
  previousDesignation: BriefcaseBusiness,
  experienceYears: BriefcaseBusiness,
};

type StateItem = {
  id: number;
  name: string;
};

type DistrictItem = {
  id: number;
  name: string;
};

export function CreateProfileScreen({onOpenDocuments}: {onOpenDocuments: () => void}) {
  const p = usePalette();
  const navigation = useNavigation<any>();
  const runtime = useRuntime();
  const status = useCms(state => state.ceProfileStatus);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>(() =>
    blank(status?.Name ?? '', status?.aadhaarMasked ?? '', status?.panMasked ?? ''),
  );
  const [dialog, setDialog] = useState<{title: string; message: string; variant: 'alert' | 'error' | 'success'}>();
  const [busy, setBusy] = useState(false);
  const update = (key: Key, value: string) => setForm(current => ({...current, [key]: value}));

  const [states, setStates] = useState<StateItem[]>([]);
  const [districts, setDistricts] = useState<DistrictItem[]>([]);
  const [statesLoading, setStatesLoading] = useState(false);
  const [profileApproval, setProfileApproval] = useState<string | null>();
  const approvalStatus = useProfileApproval(profileApproval);
  const [profileLoading, setProfileLoading] = useState(false);
  const [districtsLoading, setDistrictsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [Ids, setIds] = useState<{stateId: number; districtId: number}>({stateId: 0, districtId: 0});
  const [locationSheet, setLocationSheet] = useState(false);
  const [locationMode, setLocationMode] = useState<LocationMode>('state');

  useEffect(() => {
    let active = true;

    async function loadStates() {
      setStatesLoading(true);
      setApiError('');

      try {
        const response = await runtime.ceApi.getStates();
        if (active) {
          setStates(Array.isArray(response.data) ? response.data : []);
        }
      } catch {
        if (active) {
          setApiError('Could not load states.');
        }
      } finally {
        if (active) {
          setStatesLoading(false);
        }
      }
    }

    async function loadProfile() {
      setProfileLoading(true);
      try {
        const response = await runtime.ceApi.getProfile();
        const profile = response.profile;
        if (!active || !profile) return;
        setProfileApproval(profile.ApprovalStatus);

        setForm(current => ({
          ...current,
          name: String(profile.Name ?? current.name),
          mobile: String(profile.Mobile ?? current.mobile),
          email: String(profile.Email ?? current.email),
          address: String(profile.Address ?? current.address),
          city: String(profile.City ?? current.city),
          stateId: String(profile.StateId ?? current.stateId),
          districtId: String(profile.DistrictId ?? current.districtId),
          pinCode: String(profile.PinCode ?? current.pinCode),
          referenceName: String(profile.ReferenceName ?? current.referenceName),
          referenceMobile: String(profile.ReferenceMobile ?? current.referenceMobile),
          referenceEmail: String(profile.ReferenceEmail ?? current.referenceEmail),
          referenceRelation: String(profile.ReferenceRelation ?? current.referenceRelation),
          referenceAddress: String(profile.ReferenceAddress ?? current.referenceAddress),
          emergencyContactName: String(profile.EmergencyContactName ?? current.emergencyContactName),
          emergencyContactMobile: String(profile.EmergencyContactMobile ?? current.emergencyContactMobile),
          emergencyContactRelation: String(profile.EmergencyContactRelation ?? current.emergencyContactRelation),
          emergencyContactAddress: String(profile.EmergencyContactAddress ?? current.emergencyContactAddress),
          vehicleType: String(profile.VehicleType ?? current.vehicleType),
          vehicleNumber: String(profile.VehicleNumber ?? current.vehicleNumber),
          aadhaarNumber: String(profile.AadhaarNumber ?? current.aadhaarNumber),
          panNumber: String(profile.PANNumber ?? current.panNumber),
          otherDocumentName: String(profile.OtherDocumentName ?? current.otherDocumentName),
          otherDocumentNumber: String(profile.OtherDocumentNumber ?? current.otherDocumentNumber),
          civilScore: String(profile.CivilScore ?? current.civilScore),
          educationQualification: String(profile.EducationQualification ?? current.educationQualification),
          educationInstitute: String(profile.EducationInstitute ?? current.educationInstitute),
          educationYear: String(profile.EducationYear ?? current.educationYear),
          workExperienceType: String(profile.WorkExperienceType ?? current.workExperienceType),
          previousCompany: String(profile.PreviousCompany ?? current.previousCompany),
          previousDesignation: String(profile.PreviousDesignation ?? current.previousDesignation),
          experienceYears: String(profile.ExperienceYears ?? current.experienceYears),
        }));
      } catch {
        if (active) setApiError('Could not load CE profile.');
      } finally {
        if (active) setProfileLoading(false);
      }
    }

    void loadStates();
    void loadProfile();

    return () => {
      active = false;
    };
  }, [runtime]);

  async function loadDistricts(stateId: number) {
    setDistrictsLoading(true);
    setApiError('');
    try {
      const response = await runtime.ceApi.getDistricts(stateId);
      if (Array.isArray(response.data)) {
        setDistricts(response.data);
      } else {
        setDistricts([]);
      }
    } catch {
      setDistricts([]);
      setApiError('Could not load districts.');
    } finally {
      setDistrictsLoading(false);
    }
  }

  useEffect(() => {
    const stateId = Number(form.stateId);
    if (!stateId) {
      setDistricts([]);
      return;
    }
    void loadDistricts(stateId);
  }, [form.stateId, runtime]);

  const validate = () => {
    const missing = groups[step]
      .filter(field => field.required && !form[field.key].trim())
      .map(field => field.label);
    if (missing.length) {
      setDialog({variant: 'alert', title: 'Required fields', message: `Please fill: ${missing.join(', ')}`});
      return false;
    }
    return true;
  };

  const continueStep = () => {
    if (!validate()) return;
    if (step < steps.length - 1) setStep(value => value + 1);
    else
      setDialog({
        variant: 'alert',
        title: 'Submit CE profile',
        message: 'Please review your details and submit the profile.',
      });
  };

  const submit = async () => {
    setBusy(true);

    try {
      const response = await runtime.ceApi.updateProfile({
        ...form,
        stateId: Number(form.stateId) || 0,
        districtId: Number(form.districtId) || 0,
      });
      const status = response.approvalStatus ? `\nApproval status: ${response.approvalStatus}` : '';
      const account = response.accountEnabled === false ? '\nAccount status: Disabled until approval.' : '';
      setDialog({
        variant: 'success',
        title: 'Profile submitted',
        message: `${response.message ?? 'Your CE profile was submitted successfully.'}${status}${account}`,
      });
    } catch (error) {
      setDialog({
        variant: 'error',
        title: 'Could not submit profile',
        message: apiErrorMessage(error, 'Please check your details and try again.'),
      });
    } finally {
      setBusy(false);
    }
  };

  const returnToStatus = async () => {
    setDialog(undefined);
    try {
      await runtime.refreshCeProfileStatus(true);
    } finally {
      navigation.goBack();
    }
  };

  const confirm = dialog?.title === 'Submit CE profile';
  const submitted = dialog?.variant === 'success';
  const isLoading = statesLoading || profileLoading || busy;

  return (
    <View style={{flex: 1, backgroundColor: p.background}}>
      <CmsAppBar
        includeTopInset
        title="Create CE profile"
        subtitle={steps[step] + ' details'}
        onBack={() => navigation.goBack()}
        right={<CeDocumentsAppBarAction onPress={onOpenDocuments} approvalStatus={profileLoading ? undefined : approvalStatus} />}
      />
      <Panel>
        <SectionHeading title="Create CE profile" />
        <View style={{backgroundColor: p.infoBackground, borderColor: p.border, borderWidth: 1, borderRadius: 14, padding: 10}}>
          <CmsStepIndicator steps={steps} currentIndex={step} />
        </View>
        <Card>
          <Copy kind="section" style={{color: p.primary}}>
            {steps[step]} details
          </Copy>
          <View style={{gap: 12, marginTop: 10}}>
            {groups[step].map(field => {
              const Icon = icons[field.key] ?? FileText;
              if (field.key === 'vehicleType') {
                return (
                  <View key={field.key} style={{gap: 6}}>
                    <Copy kind="label">Vehicle type</Copy>
                    <View
                      style={{
                        backgroundColor: p.surface,
                        borderColor: p.border,
                        borderWidth: 1,
                        borderRadius: 12,
                        paddingHorizontal: 12,
                      }}>
                      {(['Car', 'Bike'] as const).map(option => (
                        <CmsRadioButton
                          key={option}
                          label={option}
                          selected={form.vehicleType === option}
                          icon={option === 'Car' ? Car : Bike}
                          onPress={() => update('vehicleType', option)}
                        />
                      ))}
                    </View>
                  </View>
                );
              }
              if (field.key === 'stateId' || field.key === 'districtId') {
                const isState = field.key === 'stateId';
                const selected = isState
                  ? (states ?? []).find(item => String(item.id) === form.stateId)
                  : (districts ?? []).find(item => String(item.id) === form.districtId);
                return (
                  <Pressable
                    key={field.key}
                    accessibilityRole="button"
                    accessibilityLabel={field.label}
                    onPress={() => {
                      setLocationMode(isState ? 'state' : 'district');
                      setLocationSheet(true);
                    }}>
                    <View pointerEvents="none">
                      <AuthField
                        label={field.label}
                        placeholder={selected?.name ?? `Select ${isState ? 'state' : 'district'}`}
                        leftIcon={Icon}
                        value={selected?.name ?? ''}
                        onChangeText={() => undefined}
                      />
                    </View>
                  </Pressable>
                );
              }
              const locked = field.key === 'mobile' || field.key === 'email';
              return (
                <AuthField
                  key={field.key}
                  label={field.label}
                  placeholder={field.label}
                  leftIcon={Icon}
                  value={form[field.key]}
                  editable={!locked}
                  onChangeText={value => update(field.key, value)}
                  keyboardType={field.keyboardType}
                  rightIcon={locked ? LockKeyhole : field.key === 'mobile' ? Check : undefined}
                  rightLabel={locked ? 'Field is locked' : undefined}
                />
              );
            })}
            <Action label={step === steps.length - 1 ? 'Review & submit' : 'Continue'} onPress={continueStep} />
            {step > 0 && <Action label="Back" outline onPress={() => setStep(value => value - 1)} />}
          </View>
        </Card>

        <CeLocationBottomSheet
          visible={locationSheet}
          mode={locationMode}
          states={states ?? []}
          districts={districts ?? []}
          loading={locationMode === 'state' ? statesLoading : districtsLoading}
          onClose={() => setLocationSheet(false)}
          onBack={() => setLocationMode('state')}
          onStateSelect={(item: LocationOption) => {
            setIds(prev => ({...prev, stateId: item.id, districtId: 0}));
            update('stateId', String(item.id));
            update('districtId', '');
            setLocationMode('district');
          }}
          onDistrictSelect={(item: LocationOption) => {
            update('districtId', String(item.id));
            setIds(prev => ({...prev, districtId: item.id}));
            setLocationSheet(false);
          }}
        />
        <CmsAlertModal
          visible={!!dialog}
          variant={dialog?.variant ?? 'alert'}
          title={dialog?.title ?? ''}
          message={dialog?.message ?? ''}
          palette={p}
          onDismiss={() => !busy && setDialog(undefined)}
          dismissDisabled={busy}
          primaryAction={
            confirm
              ? {label: 'Submit', onPress: () => void submit(), busy}
              : submitted
                ? {label: 'OK', onPress: () => void returnToStatus()}
                : {label: 'OK', onPress: () => setDialog(undefined)}
          }
          secondaryAction={confirm ? {label: 'Cancel', onPress: () => setDialog(undefined)} : undefined}
        />
      </Panel>

      {isLoading && <VwiLogoAnimation visible size={100} speed={3} />}
    </View>
  );
}
