import React, {useCallback, useEffect, useState} from 'react';
import {useFocusEffect, useIsFocused} from '@react-navigation/native';
import {AppState, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Scooter, Landmark, History, ScanLine} from 'lucide-react-native';
import Svg, {Defs, LinearGradient, Rect, Stop} from 'react-native-svg';
import IdCard from 'lucide-react-native/icons/id-card';
import {VastBrandMark} from '../../../branding/VastBrand';
import {CeHomeArtwork} from '../components/CeHomeArtwork';
import CircleX from 'lucide-react-native/icons/circle-x';
import {ArrowRight, Bell, CircleCheck, Clock3, Eye, EyeOff, FileText, HelpCircle, LogOut, UserRound, Wallet} from '../../../debug/icons';
import {Copy, money, Notice, usePalette} from '../../../debug/ui';
import {useCms, useRuntime} from '../../../debug/state';
import {useLayout} from '../../../layout';
import {useAuth} from '../../../hooks/useAuth';
import {CeApprovalCelebration} from '../components/CeApprovalCelebration';
import {VwiLogoAnimation} from '../components/VwiLogoAnimation';
import {CmsAlertModal} from '../../../ui/CmsFeedback';
import {useTranslation} from '../../../i18n';

export function CeProfileStatusScreen({brand, onEdit, onNotifications, onTransactions, onPickups, onProfile}: {
  brand: string; onTransactions: () => void; onPickups: () => void; onProfile: () => void; onNotifications: () => void; onEdit: () => void}) {
  const p = usePalette();
  const {t} = useTranslation();
  const {gutter, width} = useLayout();
  const runtime = useRuntime();
  const {logout: signOut} = useAuth();
  const focused = useIsFocused();
  const status = useCms(state => state.ceProfileStatus);
  const approvalUnacknowledged = useCms(state => state.ceApprovalUnacknowledged);
  const [error, setError] = useState('');
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [minimumElapsed, setMinimumElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinimumElapsed(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useFocusEffect(useCallback(() => {
    let active = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      if (!runtime.store.getState().ceProfileStatus) {
        clearTimeout(timeout);
        timeout = setTimeout(() => setError('Profile status request timed out. Please try again.'), 10000);
      }
      void runtime.refreshCeProfileStatus().then(() => {
        if (active) setError('');
      }).catch(() => {
        if (active && !runtime.store.getState().ceProfileStatus) setError('Could not load CE profile status.');
      }).finally(() => clearTimeout(timeout));
    };
    refresh();
    const appState = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    const pendingCheck = setInterval(() => {
      const approval = runtime.store.getState().ceProfileStatus?.ApprovalStatus?.trim().toLowerCase();
      if (AppState.currentState === 'active' && approval?.includes('pending')) refresh();
    }, 30000);
    return () => {
      active = false;
      clearTimeout(timeout);
      clearInterval(pendingCheck);
      appState.remove();
    };
  }, [runtime]));

  const loaderVisible = focused && (!minimumElapsed || (!status && !error));
  const approvalLabel = status?.ApprovalStatus?.trim() ?? '';
  const approval = approvalLabel.toLowerCase();
  const pending = approval.includes('pending');
  const balanceMasked = !status?.Status || pending;
  const remarks = status?.RejectionRemarks?.trim();
  const {Icon: StatusIcon, color: statusColor, background: statusBackground, label: statusLabel} =
    approval === 'approved' ? {Icon: CircleCheck, color: p.success, background: p.successBackground, label: t('ceRecord.approved')}
    : approval === 'rejected' ? {Icon: CircleX, color: p.danger, background: p.dangerBackground, label: t('ceRecord.rejected')}
    : pending || !approval ? {Icon: Clock3, color: p.warning, background: p.warningBackground,
      label: !approval || approval === 'pending approval' ? t('ce.pendingApproval')
        : approval === 'pending' ? t('ceRecord.pending') : approvalLabel}
    : {Icon: HelpCircle, color: p.textMuted, background: p.surface, label: approvalLabel};

  const [hidden, setHidden] = useState(false);
  const balance = useCms(state => state.snapshot?.walletBalance);
  const hasAlerts = useCms(state => state.snapshot?.activity?.some(item => item.status === 'Pending'));
  const {accent, background: canvas} = p;
  const tint = accent + '1A';
  const name = status?.Name?.trim() || 'CE';
  const canReveal = !balanceMasked && typeof balance === 'number' && Number.isFinite(balance);
  const needsProfile = status?.nextScreen === 'PROFILE_FORM';
  const masked = hidden || balanceMasked;

  return <View style={[styles.screen, {backgroundColor: canvas}]}>
    <View style={[styles.heroBar, {paddingLeft: gutter, paddingRight: gutter - 6}]}>
      <VastBrandMark size={31} />
      <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.brand, {color: p.text}]}>{brand}</Text>
      <View style={[styles.role, {backgroundColor: accent}]}><Text style={[styles.roleLabel, {color: p.onPrimary}]}>CE</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel={t('nav.notifications')} style={styles.icon} onPress={onNotifications}>
        <Bell color={p.text} size={23} />
        {hasAlerts && <View style={[styles.dot, {borderColor: canvas}]} />}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t('auth.logout')} style={styles.icon} onPress={() => setLogoutOpen(true)}>
        <LogOut color={p.text} size={21} />
      </Pressable>
    </View>
    <ScrollView contentContainerStyle={[styles.content, {paddingHorizontal: gutter}]} showsVerticalScrollIndicator={false}>
      {!!error && <Notice title={error} error />}
      {status && <>
        <View style={styles.banner}>
          <View style={styles.greeting}>
            <View style={[styles.avatar, {backgroundColor: accent}, width < 365 && styles.smallAvatar]}>
              <Text style={[styles.initials, {color: p.onPrimary}]}>{name.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={styles.welcome}>
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.caption, {color: p.textMuted}]}>{t('ce.welcome')}</Text>
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.name, {color: p.text}]}>{name}</Text>
            </View>
          </View>
          <View pointerEvents="none" accessible={false} style={styles.art}><CeHomeArtwork /></View>
        </View>
        <View style={[styles.summary, {backgroundColor: p.surface, borderColor: p.border, shadowColor: accent}]}>
          <View style={styles.balanceRow}>
            <View style={[styles.wallet, {backgroundColor: accent}]}><Wallet size={20} color={p.onPrimary} /></View>
            <View style={styles.copy}>
              <Text style={[styles.caption, {color: p.textMuted}]}>{t('ce.availableBalance')}</Text>
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.amount, {color: p.text}]}>
                {masked ? '••••' : canReveal ? money(balance, true) : '—'}
              </Text>
            </View>
            {canReveal && <Pressable accessibilityRole="button" accessibilityLabel={t(hidden ? 'ce.showBalance' : 'ce.hideBalance')}
              onPress={() => setHidden(value => !value)} style={styles.icon}>
              {hidden ? <EyeOff size={21} color={p.text} /> : <Eye size={21} color={p.text} />}
            </Pressable>}
          </View>
          <View style={[styles.status, {backgroundColor: pending ? tint : statusBackground}]}>
            <View style={styles.statusIcon}><StatusIcon size={25} color={pending ? accent : statusColor} /></View>
            <View style={styles.copy}>
              <Text style={[styles.caption, {color: p.textMuted}]}>{t('ce.status')}</Text>
              <Text style={[styles.statusValue, {color: pending ? p.text : statusColor}]}>{statusLabel}</Text>
            </View>
          </View>
        </View>
        {!!remarks && <View style={[styles.remarks, {backgroundColor: p.dangerBackground}]}>
          <Copy kind="section" style={{color: p.danger}}>{t('ceRecord.remarks')}</Copy>
          <Copy>{remarks}</Copy>
        </View>}
        <Text accessibilityRole="header" style={[styles.heading, {color: p.text}]}>{t('ce.profileDetails')}</Text>
        <View style={[styles.details, {backgroundColor: p.surface, borderColor: p.border}]}>
          {[
            {Icon: UserRound, label: t('ce.name'), value: status.Name},
            {Icon: IdCard, label: t('ce.aadhaar'), value: status.aadhaarMasked},
            {Icon: FileText, label: t('ce.pan'), value: status.panMasked},
          ].map(({Icon, label, value}) => (
            <View key={label} style={[styles.detail, {backgroundColor: p.surface}]}>
              <View style={[styles.detailIcon, {backgroundColor: tint}]}><Icon color={accent} size={19} /></View>
              <Text style={[styles.detailLabel, {color: p.text}]}>{label}</Text>
              <Text style={[styles.detailValue, {color: p.text}]}>{value || '—'}</Text>
            </View>
          ))}
        </View>
        {(needsProfile || approval === 'approved') && <Pressable accessibilityRole="button" onPress={needsProfile ? onEdit : onProfile}
          style={({pressed}) => [styles.completeButton, {backgroundColor: accent, opacity: pressed ? 0.82 : 1}]}>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs><LinearGradient id="profile" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={accent} />
              <Stop offset="100%" stopColor={p.primary} />
            </LinearGradient></Defs>
            <Rect width="100%" height="100%" fill="url(#profile)" />
          </Svg>
          <Text style={[styles.buttonLabel, {color: p.onPrimary}]}>{t(needsProfile ? 'ce.completeProfile' : 'ce.viewProfile')}</Text>
          <ArrowRight color={p.onPrimary} size={21} />
        </Pressable>}
        <View style={[styles.actions, {backgroundColor: p.surface, borderColor: p.border, shadowColor: accent}]}>
          {[
            {Icon: Scooter, label: t('ce.cashPickup'), open: onPickups},
            {Icon: Landmark, label: t('ce.bankDeposit'), open: undefined},
            {Icon: History, label: t('nav.transactions'), open: onTransactions},
            {Icon: ScanLine, label: t('ce.qrCollect'), open: undefined},
          ].map(({Icon, label, open}, index) => (
            <Pressable key={label} accessibilityRole="button" accessibilityState={{disabled: !open}}
              disabled={!open} onPress={open}
              style={({pressed}) => [styles.action, {backgroundColor: pressed || index === 0 ? tint : canvas, opacity: open ? 1 : 0.62}]}>
              <Icon size={26} color={accent} strokeWidth={2} />
              <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.actionLabel, {color: p.text}]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </>}
    </ScrollView>
    {loaderVisible && <VwiLogoAnimation inline size={100} speed={3} />}
    {focused && approvalUnacknowledged && !loaderVisible && !logoutOpen && (
      <CeApprovalCelebration onDismiss={runtime.acknowledgeCeApproval} />
    )}
    <CmsAlertModal
      variant="warning"
      title={t('auth.logout')}
      message={t('profile.logoutConfirm')}
      visible={logoutOpen}
      palette={p}
      onDismiss={() => setLogoutOpen(false)}
      primaryAction={{label: t('auth.logout'), onPress: () => { setLogoutOpen(false); void signOut(); }}}
      secondaryAction={{label: t('profile.cancel'), onPress: () => setLogoutOpen(false)}}
    />
  </View>;
}

const styles = StyleSheet.create({
  screen: {flex: 1},
  heroBar: {minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 5},
  brand: {flex: 1, marginLeft: 3, fontSize: 20, fontWeight: '800'},
  role: {paddingHorizontal: 12, paddingVertical: 5, borderRadius: 18},
  roleLabel: {fontWeight: '800', fontSize: 12},
  icon: {width: 42, height: 44, alignItems: 'center', justifyContent: 'center'},
  dot: {position: 'absolute', top: 8, right: 8, width: 11, height: 11, backgroundColor: '#F33F57', borderRadius: 6, borderWidth: 1.5},
  content: {width: '100%', maxWidth: 600, alignSelf: 'center', paddingBottom: 24},
  banner: {flexDirection: 'row', alignItems: 'center', minHeight: 78},
  art: {width: '63%', aspectRatio: 720 / 290},
  greeting: {width: '37%', flexDirection: 'row', gap: 7, alignItems: 'center', paddingRight: 2},
  smallAvatar: {width: 36, height: 36, borderRadius: 18},
  avatar: {width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center'},
  initials: {fontSize: 17, fontWeight: '800'},
  welcome: {flex: 1},
  name: {fontSize: 18, fontWeight: '800'},
  caption: {fontSize: 12, fontWeight: '500'},
  summary: {marginTop: -3, padding: 7, borderRadius: 19, borderWidth: 1, elevation: 4,
    shadowOffset: {width: 0, height: 3}, shadowOpacity: 0.15, shadowRadius: 7},
  balanceRow: {flexDirection: 'row', alignItems: 'center', paddingLeft: 11, gap: 13, minHeight: 55},
  wallet: {width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center'},
  copy: {flex: 1, gap: 2},
  amount: {fontSize: 22, fontWeight: '800'},
  status: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, paddingVertical: 6, borderRadius: 13, gap: 13},
  statusIcon: {width: 32, alignItems: 'center'},
  statusValue: {fontSize: 16, fontWeight: '700'},
  remarks: {marginTop: 14, borderRadius: 14, padding: 14, gap: 4},
  heading: {fontSize: 21, fontWeight: '800', marginTop: 14, marginBottom: 7},
  details: {gap: 2, borderWidth: StyleSheet.hairlineWidth, borderRadius: 15, overflow: 'hidden', paddingVertical: 3},
  detail: {minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 6, paddingRight: 12, borderRadius: 12},
  detailIcon: {width: 38, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center'},
  detailLabel: {flex: 1, fontSize: 14, fontWeight: '500'},
  detailValue: {maxWidth: '56%', fontSize: 14, fontWeight: '700', textAlign: 'right'},
  completeButton: {overflow: 'hidden', minHeight: 46, marginTop: 12, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12},
  actions: {flexDirection: 'row', marginTop: 14, gap: 5, padding: 5, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, elevation: 3, shadowOffset: {width: 0, height: 3}, shadowOpacity: 0.13, shadowRadius: 6},
  action: {flex: 1, minHeight: 75, alignItems: 'center', paddingVertical: 10, paddingHorizontal: 2, gap: 6, borderRadius: 12},
  actionLabel: {fontSize: 12, textAlign: 'center', fontWeight: '700'},
  buttonLabel: {flexShrink: 1, paddingLeft: 10, textAlign: 'center', fontSize: 16, fontWeight: '700'},
});
