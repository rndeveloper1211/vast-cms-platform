import React, {useCallback, useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {StyleSheet, Text, useWindowDimensions, View} from 'react-native';
import {FileText} from '../../../debug/icons';
import type {CeProfileRecord, CeProfileResponse} from '../../../api/ceApi';
import {useRuntime} from '../../../debug/state';
import {Action, Card, Notice, Panel, usePalette} from '../../../debug/ui';
import {CmsAppBar} from '../../../ui/CmsAppBar';
import {useTranslation, type TranslationKey} from '../../../i18n';
import {typeStyles} from '../../../theme/ui';
import VwiLogoAnimation from '../components/VwiLogoAnimation';
import {CeDocumentsAppBarAction} from '../components/CeDocumentsAppBarAction';
import {useProfileApproval} from '../hooks/useProfileApproval';

const sections = [
  ['ce.personalDetails', [
    ['CEId', 'ceRecord.id'], ['Name', 'ce.name'], ['Mobile', 'auth.mobileNumber'],
    ['Email', 'auth.email'], ['Address', 'ce.addressField'], ['City', 'ce.cityField'],
    ['State', 'ceRecord.state'], ['District', 'ceRecord.district'], ['PinCode', 'ce.pinCode'],
    ['DateOfJoin', 'ceRecord.joined'],
  ]],
  ['ce.kyc', [
    ['AadhaarNumber', 'ce.aadhaar'], ['PANNumber', 'ce.pan'],
    ['OtherDocumentName', 'ce.otherDocumentName'], ['OtherDocumentNumber', 'ce.otherDocumentNumber'],
    ['CivilScore', 'ce.civilScore'],
  ]],
  ['ce.vehicle', [['VehicleType', 'ce.vehicleType'], ['VehicleNumber', 'ce.vehicleNumber']]],
  ['ce.education', [
    ['EducationQualification', 'ce.qualification'], ['EducationInstitute', 'ce.institute'],
    ['EducationYear', 'ce.year'],
  ]],
  ['ce.work', [
    ['WorkExperienceType', 'ce.experienceType'], ['PreviousCompany', 'ce.previousCompany'],
    ['PreviousDesignation', 'ce.previousDesignation'], ['ExperienceYears', 'ce.experienceYears'],
  ]],
  ['ce.reference', [
    ['ReferenceName', 'ce.name'], ['ReferenceMobile', 'auth.mobileNumber'],
    ['ReferenceEmail', 'auth.email'], ['ReferenceRelation', 'ce.referenceRelation'],
    ['ReferenceAddress', 'ce.addressField'],
  ]],
  ['ce.emergency', [
    ['EmergencyContactName', 'ce.contactName'], ['EmergencyContactMobile', 'auth.mobileNumber'],
    ['EmergencyContactRelation', 'ce.contactRelation'], ['EmergencyContactAddress', 'ce.addressField'],
  ]],
] as const satisfies readonly (readonly [TranslationKey, readonly (readonly [keyof CeProfileRecord, TranslationKey])[]])[];

const statusLabels: Partial<Record<string, TranslationKey>> = {
  'pending approval': 'ce.pendingApproval',
  pending: 'ceRecord.pending',
  approved: 'ceRecord.approved',
  rejected: 'ceRecord.rejected',
};

function displayValue(field: keyof CeProfileRecord, profile: CeProfileRecord) {
  const value = String(profile[field] ?? '').trim();
  if (!value) return '—';
  if (field === 'AadhaarNumber' || field === 'PANNumber' || field === 'OtherDocumentNumber') {
    return value.length > 4 ? '•••• ' + value.slice(-4) : '••••';
  }
  return field === 'DateOfJoin' ? value.split('T')[0] : value;
}

export function CeProfileScreen({brand, onBack, onOpenDocuments}: {brand: string; onBack: () => void; onOpenDocuments: () => void}) {
  const {ceApi} = useRuntime();
  const {t} = useTranslation();
  const p = usePalette();
  const [data, setData] = useState<CeProfileResponse>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setIsLoading(true);
      setData(undefined);
      setFailed(false);

      // speed={1.55} par 1 poora animation cycle ~2 sec leta hai
      const minAnimationTime = new Promise<void>(resolve => setTimeout(resolve, 2000));

      Promise.all([ceApi.getProfile(), minAnimationTime])
        .then(([profileResult]) => {
          if (!active) return;
          if (profileResult.success && profileResult.profile) {
            setData(profileResult);
          } else {
            setFailed(true);
          }
        })
        .catch(() => {
          if (active) setFailed(true);
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });

      return () => {
        active = false;
      };
    }, [ceApi, attempt]),
  );

  const profile = data?.profile;
  const approvalStatus = useProfileApproval(profile?.ApprovalStatus);

  return (
    <View style={styles.screen}>
      <CmsAppBar includeTopInset title={t('ce.profileDetails')} onBack={onBack}
        right={<CeDocumentsAppBarAction approvalStatus={isLoading ? undefined : approvalStatus} onPress={onOpenDocuments} />} />
      <Panel style={styles.screen}>
        {failed ? (
          <Card>
            <Notice title={t('ceRecord.loadError')} error />
            <Action label={t('ceRecord.retry')} onPress={() => setAttempt(value => value + 1)} />
          </Card>
        ) : isLoading || !profile ? (
          <View style={[styles.loadingContainer, {backgroundColor: p.background}]}>
            <VwiLogoAnimation visible size={100} speed={3} />
          </View>
        ) : <CeProfileReport brand={brand} profile={{...profile, ApprovalStatus: approvalStatus}} />}
      </Panel>
    </View>
  );
}

function CeProfileReport({brand, profile}: {brand: string; profile: CeProfileRecord}) {
  const {t} = useTranslation();
  const p = usePalette();
  const {fontScale} = useWindowDimensions();

  function statusText(status?: string | null) {
    const key = statusLabels[status?.trim().toLowerCase() ?? ''];
    return key ? t(key) : status || '—';
  }

  const approval = profile.ApprovalStatus?.trim().toLowerCase();
  const [statusColor, statusBackground] = approval === 'approved' ? [p.success, p.successBackground]
    : approval === 'rejected' ? [p.danger, p.dangerBackground]
    : approval === 'pending' || approval === 'pending approval' ? [p.warning, p.warningBackground]
    : [p.textMuted, p.background];

  return (
    <View style={[styles.sheet, {backgroundColor: p.surface, borderColor: p.border}]}>
      <View style={[styles.letterhead, {backgroundColor: p.primary}]}>
        <FileText size={24} color={p.onPrimary} accessible={false} />
        <View style={styles.heading}>
          <Text style={[typeStyles.label, {color: p.onPrimary}]}>{brand}</Text>
          <Text accessibilityRole="header" style={[typeStyles.title, {color: p.onPrimary}]}>
            {String(profile.Name ?? '').trim() || t('ce.profileDetails')}
          </Text>
        </View>
      </View>
      <View style={styles.body}>
        <View style={[styles.summary, {borderBottomColor: p.border}]}>
          <Text style={[typeStyles.label, {color: p.text}]}>{t('ce.status')}</Text>
          <View style={[styles.status, {backgroundColor: statusBackground}]}>
            <Text style={[typeStyles.label, {color: statusColor}]}>{statusText(profile.ApprovalStatus)}</Text>
          </View>
        </View>
        {!!profile.RejectionRemarks && <DetailRow label={t('ceRecord.remarks')}
          value={profile.RejectionRemarks} stacked={fontScale >= 1.4} />}
        {sections.map(([title, fields]) => (
          <View key={title} style={[styles.section, {borderColor: p.border}]}>
            <View style={[styles.sectionHeading, {backgroundColor: p.background, borderLeftColor: p.accent}]}>
              <Text accessibilityRole="header" style={[typeStyles.label, {color: p.text}]}>{t(title)}</Text>
            </View>
            {fields.map(([field, label], index) => <DetailRow key={field} label={t(label)}
              value={displayValue(field, profile)} shaded={index % 2 === 1} stacked={fontScale >= 1.4} />)}
          </View>
        ))}
      </View>
    </View>
  );
}

function DetailRow({label, value, shaded, stacked}: {
  label: string; value: string; shaded?: boolean; stacked: boolean;
}) {
  const p = usePalette();
  return <View style={[
    styles.row, stacked && styles.stackedRow,
    {borderTopColor: p.border, backgroundColor: shaded ? p.background : p.surface},
  ]}>
    <Text style={[typeStyles.small, !stacked && styles.labelCell, {color: p.textMuted}]}>{label}</Text>
    <Text style={[typeStyles.body, !stacked && styles.valueCell, {color: p.text}]} selectable>{value}</Text>
  </View>;
}

const styles = StyleSheet.create({
  screen: {flex: 1},
  loadingContainer: {flex: 1},
  sheet: {width: '100%', maxWidth: 680, alignSelf: 'center', borderWidth: 1, borderRadius: 8, overflow: 'hidden'},
  letterhead: {flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18},
  heading: {flex: 1, minWidth: 0, gap: 3},
  body: {padding: 14, gap: 16},
  summary: {flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth},
  status: {maxWidth: '100%', borderRadius: 6, paddingVertical: 4, paddingHorizontal: 10},
  section: {borderWidth: StyleSheet.hairlineWidth, borderRadius: 5, overflow: 'hidden'},
  sectionHeading: {paddingHorizontal: 12, paddingVertical: 9, borderLeftWidth: 3},
  row: {flexDirection: 'row', alignItems: 'baseline', gap: 10, paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth},
  stackedRow: {flexDirection: 'column', alignItems: 'stretch', gap: 2},
  labelCell: {flex: 2, minWidth: 0},
  valueCell: {flex: 3, minWidth: 0},
});
