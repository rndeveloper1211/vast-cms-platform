import React, {useState} from 'react';
import {Alert, Pressable, StyleSheet, View, Text, type ViewStyle} from 'react-native';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ArrowLeftRight, Bell, ChevronRight, CirclePlus, Eye, EyeOff, History, ReceiptText, Store, Upload,
  UsersRound, UserRound, Wallet as WalletIcon, LockKeyhole, HelpCircle, LogOut, type LucideIcon,
} from './icons';
import Svg, {Path, Defs, LinearGradient, Stop, Rect, Circle, G} from 'react-native-svg';
import type {ActivityItem, Collection, Snapshot, Status} from '../api/client';
import {maxContentWidth, useLayout} from '../layout';
import {palettes, type ThemeId} from '../theme/colors';
import {hScale, wScale} from '../theme/ui';
import {CmsToast} from '../ui/CmsFeedback';
import {VastBrandMark} from '../branding/VastBrand';
import {CmsTopTabs} from '../ui/CmsSelection';
import {useCopyHandover} from './handover';
import type {PortalTabs, WorkRoutes} from '../navigation/routes';
import {useCms, useRuntime} from './state';
import {Action, Brand, Card, Chip, Copy, DataState, Field, Link, money, Notice, Panel, SectionHeading, usePalette} from './ui';
import { CmsStepIndicator } from '../ui/CmsStepIndicator';
import {useAuth} from '../hooks/useAuth';
import {languageOptions, useTranslation, type TranslationKey} from '../i18n';

type TabProps<T extends keyof PortalTabs> = CompositeScreenProps<
  BottomTabScreenProps<PortalTabs, T>, NativeStackScreenProps<WorkRoutes>
>;

function IconTile({icon: Icon}: {icon: LucideIcon}) {
  const p = usePalette();
  return <View style={[styles.iconTile, {backgroundColor: p.infoBackground}]}><Icon color={p.accent} size={wScale(21)} /></View>;
}

const themeVisuals = [
  {label: 'Light Theme', bg: '#FFFCF5', end: '#FFF0D1', ink: '#111827', border: '#E9C36B', colors: ['#D99B00','#F5B900','#FCE9C0']},
  {label: 'Everest Theme', bg: '#F1FAFC', end: '#CBE8ED', ink: '#102337', border: '#B6D2E2', colors: ['#00845F','#00B38A','#A9E7DB']},
  {label: 'Royal Blue', bg: '#F0F6FF', end: '#C9DFFF', ink: '#101B35', border: '#C2D5F0', colors: ['#101BA0','#0059E8','#A7CBFF']},
  {label: 'Warm Sand', bg: '#FFF9EF', end: '#FFE4B9', ink: '#42220D', border: '#EED5B7', colors: ['#A13D00','#D86A00','#FFDFAB']},
  {label: 'Midnight Dark', bg: '#101B35', end: '#123E65', ink: '#FFFFFF', border: '#54708E', colors: ['#00DDEB','#00AFC5','#063A58']},
  {label: 'Gold Black', bg: '#090E18', end: '#272016', ink: '#FFFFFF', border: '#A88A48', colors: ['#FFD000','#FFB800','#4B391C']},
];
function visualIndex(label: string, fallback: number) {
  const l = label.toLowerCase();
  const i = l.includes('everest') ? 1 : l.includes('royal') ? 2 : l.includes('sand') ? 3 : l.includes('midnight') || l.includes('dark') ? 4 : l.includes('gold') || l.includes('black') ? 5 : l.includes('light') ? 0 : fallback;
  return Math.min(5, Math.max(0, i));
}
function ThemeArtwork({index}: {index: number}) {
  const v = themeVisuals[index];
  const gold = index === 0 || index === 5;
  const wave = gold ? '#E5A51C' : index === 2 ? '#176BD8' : '#ECA34C';
  const backgroundId = `theme-bg-${index}`;
  const waveId = `theme-wave-${index}`;
  const mountId = `theme-mount-${index}`;
  return <Svg pointerEvents="none" width="100%" height="100%" viewBox="0 0 200 120"
    preserveAspectRatio="none" style={[StyleSheet.absoluteFill, {borderRadius: 17}]}>
    <Defs>
      <LinearGradient id={backgroundId} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={v.bg}/><Stop offset="1" stopColor={v.end}/></LinearGradient>
      <LinearGradient id={waveId} x1="0" y1="0" x2="0.7" y2="1"><Stop offset="0" stopColor={gold ? '#FFF4B0' : index === 2 ? '#B6DBFF' : '#FFE5B0'}/><Stop offset="0.48" stopColor={wave}/><Stop offset="0.72" stopColor={gold ? '#A76B08' : wave}/><Stop offset="1" stopColor={gold ? '#FFDA70' : wave}/></LinearGradient>
      <LinearGradient id={mountId} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#EAFBFF"/><Stop offset="1" stopColor="#187E92"/></LinearGradient>
    </Defs>
    <Rect width="200" height="120" fill={`url(#${backgroundId})`}/>
    {index === 1 ? <G>
      <Path d="M45 120L100 84 115 94 146 55 160 73 174 58 200 88V120Z" fill="#A4D6E0"/>
      <Path d="M80 120L132 82 145 87 165 49 200 88V120Z" fill={`url(#${mountId})`}/>
      <Path d="M145 87L165 49 181 69 169 64 163 76 158 66Z" fill="#F5FDFF"/>
      <Path d="M165 49L177 87 200 106V88Z" fill="#388AA5"/>
      <Path d="M20 120Q90 116 123 99T200 92V120Z" fill="#53B6B6" opacity={0.65}/>
    </G> : index === 4 ? <G>
      {[ [112,49],[143,35],[183,45],[98,66],[170,23],[130,61] ].map(([x,y],i)=><Circle key={i} cx={x} cy={y} r={0.9} fill="#D5EEFF"/>)}
      <Path d="M167 48A12 12 0 1 0 180 65A10 10 0 0 1 167 48Z" fill="#F4F9FF"/>
      <Path d="M0 120Q48 92 90 104T200 74V120Z" fill="#225B8B"/>
      <Path d="M0 120Q70 108 112 115T200 92V120Z" fill="#103C64"/>
      {[ [116,104,17],[137,109,24],[155,101,32],[180,106,26],[194,99,35] ].map(([x,y,h],i)=><Path key={i} d={`M${x} ${y-h}l${-h/5} ${h*.42}h${h/9}l${-h/5} ${h*.38}h${h*.27}v${h*.2}h3v${-h*.2}h${h*.27}l${-h/5} ${-h*.38}h${h/9}Z`} fill="#071B32"/>)}
    </G> : <G>
      <Path d="M0 120C70 116 94 102 125 86S170 64 200 79V120Z" fill={wave} opacity={0.18}/>
      <Path d="M35 120C95 120 111 104 145 89S183 75 200 83V120Z" fill={`url(#${waveId})`} opacity={index===5?1:0.55}/>
      <Path d="M55 120C110 119 137 97 165 91S190 94 200 86V120Z" fill={`url(#${waveId})`}/>
      <Path d="M100 120C144 115 165 96 200 99" stroke={gold?'#FFE8A0':'#FFFFFF'} strokeWidth="1.2" fill="none" opacity={0.7}/>
    </G>}
  </Svg>;
}
function LegacyGoldMark({initials}: {initials: string}) {
  return <View style={premium.logo}><Svg width="100%" height="100%" viewBox="0 0 72 72" style={StyleSheet.absoluteFill}><Defs><LinearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFF9DA"/><Stop offset="0.32" stopColor="#F9C541"/><Stop offset="0.58" stopColor="#B67A05"/><Stop offset="0.82" stopColor="#FFE58B"/><Stop offset="1" stopColor="#D99B15"/></LinearGradient></Defs><Rect x="1" y="1" width="70" height="70" rx="17" fill="url(#metal)" stroke="#FFE7A0" strokeWidth="2"/></Svg><Text style={premium.logoText}>{initials}</Text></View>;
}

export function ItemRow({icon, title, detail, status, onPress}: {
  icon: LucideIcon; title: string; detail: string; status?: Status; onPress?: () => void;
}) {
  const p = usePalette();
  const {compact} = useLayout();
  const content = <>
    <IconTile icon={icon} />
    <View style={styles.rowText}>
      <Copy kind="label">{title}</Copy>
      <Copy kind="small" muted>{detail}</Copy>
      {status && compact && <Chip value={status} />}
    </View>
    {status && !compact && <Chip value={status} />}
    {onPress && !status && <ChevronRight size={wScale(17)} color={p.textMuted} />}
  </>;
  return onPress
    ? <Pressable accessibilityRole="button" accessibilityLabel={title}
        onPress={onPress} style={[styles.item, {borderColor: p.border}]}>{content}</Pressable>
    : <View style={[styles.item, {borderColor: p.border}]}>{content}</View>;
}

export function CollectionRow({item, onPress}: {item: Collection; onPress?: () => void}) {
  return <ItemRow icon={Store} title={item.merchant} detail={money(item.amount) + ' • Assigned'} status={item.status} onPress={onPress} />;
}

export function ActivityRow({item}: {item: ActivityItem}) {
  return <ItemRow icon={item.title.includes('handover') ? ArrowLeftRight : ReceiptText}
    title={item.title} detail={item.date} status={item.status} />;
}

function WalletCard({balance, openLedger, style, masked = false}: {balance: number; openLedger?: () => void; style?: ViewStyle; masked?: boolean}) {
  const p = usePalette();
  const {compact, gap} = useLayout();
  const [visible, setVisible] = useState(true);
  return (
    <View style={[styles.walletCard, {padding: gap + 3, backgroundColor: p.walletBackground}, style]}>
      <View pointerEvents="none" style={styles.walletMark}>
        <View style={{opacity: 0.7}}><VastBrandMark size={129} /></View>
      </View>
      <Copy kind="label" style={{color: p.walletText}}>CMS Wallet Balance</Copy>
      <View style={styles.walletValueRow}>
        <Copy style={[styles.balance, compact && styles.compactBalance, {color: p.walletText}]}>{visible ? money(balance, true) : '₹ ••••••'}</Copy>
        {!masked && <Pressable style={styles.iconButton} accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide wallet balance' : 'Show wallet balance'} onPress={() => setVisible(value => !value)}>
          {visible ? <Eye color={p.walletText} size={wScale(21)} /> : <EyeOff color={p.walletText} size={wScale(21)} />}
        </Pressable>}
      </View>
      {openLedger && (
        <Pressable accessibilityRole="button" accessibilityLabel="View ledger" onPress={openLedger} style={styles.ledgerLink}>
          <Copy kind="label" style={{color: p.walletText, textDecorationLine: 'underline'}}>View ledger</Copy>
          <ChevronRight color={p.walletText} size={wScale(17)} />
        </Pressable>
      )}
    </View>
  );
}

function TodayCard({summary, rce, style}: {summary?: Snapshot['today']; rce: boolean; style?: ViewStyle}) {
  const p = usePalette();
  const {compact} = useLayout();
  const safeSummary = summary ?? {
    assigned: 0,
    collectedCount: 0,
    collected: 0,
    pending: 0,
    reconciled: 0,
  };
  const stats = rce
    ? [['Assigned', String(safeSummary.assigned)], ['Collected', String(safeSummary.collectedCount)], ['Pending handover', money(safeSummary.pending)]]
    : [['Collected', money(safeSummary.collected)], ['Pending handover', money(safeSummary.pending)], ['Reconciled', money(safeSummary.reconciled)]];
  return (
    <Card style={style}>
      <Copy kind="section">Today</Copy>
      <View style={compact ? styles.stackedMetrics : styles.metrics}>
        {stats.map(([title, amount], index) => (
          <View key={title} style={[
            compact ? styles.stackedMetric : styles.metric,
            index > 0 && (compact ? styles.metricTopBorder : styles.metricLeftBorder),
            {borderColor: p.border},
          ]}>
            <Copy kind="small" style={styles.metricLabel}>{title}</Copy>
            <Copy kind="section" style={[styles.metricAmount, {color: p.accent}]}>{amount}</Copy>
          </View>
        ))}
      </View>
    </Card>
  );
}

function Shortcut({title, icon, onPress}: {title: string; icon: LucideIcon; onPress: () => void}) {
  const p = usePalette();
  const {compact} = useLayout();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} style={compact ? styles.fullShortcut : styles.shortcut} onPress={onPress}>
      <Card style={styles.shortcutCard}>
        <IconTile icon={icon} />
        <Copy kind="label" style={styles.rowText}>{title}</Copy>
        <ChevronRight size={wScale(15)} color={p.textMuted} />
      </Card>
    </Pressable>
  );
}

export function Home({brand, navigation}: TabProps<'Home'> & {brand: string}) {
  const p = usePalette();
  const {gutter, gap, wide} = useLayout();
  const role = useCms(state => state.session?.role);
  const snapshot = useCms(state => state.snapshot);
  const {logout: signOut} = useAuth();
  const rce = role === 'RCE';
  const today = snapshot?.today ?? {
    assigned: 0,
    collectedCount: 0,
    collected: 0,
    pending: 0,
    reconciled: 0,
  };
  const collections = snapshot?.collections ?? [];
  const activity = snapshot?.activity ?? [];
  return (
    <View style={[styles.flex, {backgroundColor: p.background}]}>
      <View style={[styles.header, {paddingHorizontal: gutter}]}>
        <View style={styles.rowText}><Brand name={brand} /></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Notifications" style={styles.iconButton}
          onPress={() => navigation.navigate('Notifications')}>
          <Bell color={p.text} size={wScale(23)} />
          <View style={[styles.dot, {backgroundColor: p.accent, borderColor: p.background}]} />
        </Pressable>
        <View style={[styles.badge, {backgroundColor: p.infoBackground}]}>
          <Copy kind="small" style={{color: p.info, fontWeight: '800'}}>{role}</Copy>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Logout"
          style={styles.iconButton}
          onPress={() => Alert.alert('Logout', 'Are you sure you want to logout?', [
            {text: 'Cancel', style: 'cancel'},
            {text: 'Logout', style: 'destructive', onPress: () => { void signOut(); }},
          ])}>
          <LogOut color={p.text} size={wScale(21)} />
        </Pressable>
      </View>
      <DataState>
        {snapshot && <Panel>
          <View style={[wide && styles.summaryRow, {gap}]}>
            <WalletCard balance={snapshot.walletBalance} openLedger={() => navigation.navigate('Wallet')} style={wide ? styles.flex : undefined} />
            <TodayCard summary={today} rce={rce} style={wide ? styles.flex : undefined} />
          </View>
          {rce ? <>
            <View style={[wide && styles.summaryRow, {gap}]}>
              <View style={wide && styles.flex}>
                <Action label="Record collection" icon={CirclePlus} onPress={() => navigation.navigate('Collections')} />
              </View>
              <View style={wide && styles.flex}>
                <Action label="Submit handover" icon={Upload} outline onPress={() => navigation.navigate('SubmitHandover')} />
              </View>
            </View>
            <Card>
              <SectionHeading title={'Assigned collections (' + today.assigned + ')'} action="View all"
                onPress={() => navigation.navigate('Collections')} />
              {collections.length ? collections.slice(0, 3).map(item => (
                <CollectionRow key={item.id} item={item} onPress={() => navigation.navigate('CollectionDetail', {id: item.id})} />
              )) : <Notice title="No assigned collections yet." />}
            </Card>
          </> : <>
            <View style={styles.grid}>
              <Shortcut icon={UsersRound} title="RCE Team" onPress={() => navigation.navigate('Team')} />
              <Shortcut icon={ArrowLeftRight} title="Handovers" onPress={() => navigation.navigate('Handovers')} />
              <Shortcut icon={ReceiptText} title="Reconciliation" onPress={() => navigation.navigate('Reconciliation')} />
              <Shortcut icon={History} title="Cash History" onPress={() => navigation.navigate('Activity')} />
            </View>
            <Card>
              <SectionHeading title="Recent activity" action="View all" onPress={() => navigation.navigate('Activity')} />
              {activity.length ? activity.slice(0, 2).map(item => <ActivityRow key={item.id} item={item} />)
                : <Notice title="No recent activity." />}
            </Card>
          </>}
        </Panel>}
      </DataState>
    </View>
  );
}

const filters = ['All', 'Pending', 'Collected', 'Handed over', 'Reconciled'] as const;
const activityTabs = filters.map(value => ({value, label: value}));

export function Activity() {
  const ce = useCms(state => state.session?.role === 'CE');
  const {t} = useTranslation();
  const p = usePalette();
  const snapshot = useCms(state => state.snapshot);
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const clipboard = useCopyHandover();
  const handoverIds = new Set(snapshot?.handovers?.map(item => item.id));
  const items = snapshot?.activity?.filter(item => filter === 'All' || item.status === filter) ?? [];
  return <View style={styles.flex}><DataState><Panel>
    <SectionHeading title={t(ce ? 'nav.transactions' : 'nav.activity')} />
    <CmsTopTabs options={activityTabs} value={filter} onValueChange={setFilter} />
    <Card>
      {items.length ? items.map(item => (
        <View key={item.id}>
          <ActivityRow item={item} />
          {handoverIds.has(item.id) && <Link label="Copy request" accessibilityLabel={'Copy request ' + item.id}
            onPress={() => void clipboard.copy(item.id)} />}
        </View>
      )) : <Notice title="No matching activity." />}
    </Card>
  </Panel></DataState>
  {clipboard.toast && <CmsToast key={clipboard.toast.id} visible palette={p} bottomOffset={0}
    message={clipboard.toast.copied ? 'Request copied' : 'Could not copy request'}
    variant={clipboard.toast.copied ? 'copied' : 'error'} onDismiss={clipboard.dismiss} />}
  </View>;
}

export function Wallet() {
  const snapshot = useCms(state => state.snapshot);
  const role = useCms(state => state.session?.role);
  const ceStatus = useCms(state => state.ceProfileStatus);
  const masked = role === 'CE' && (!ceStatus?.Status || ceStatus?.ApprovalStatus?.toLowerCase().includes('pending'));
  return <DataState><Panel>
    <SectionHeading title="Wallet" />
    {masked ? <Card><Copy kind="label">CMS Wallet Balance</Copy><Copy kind="section" style={{marginTop: 8}}>****</Copy></Card>
      : <WalletCard balance={snapshot?.walletBalance ?? 0} />}
    <Card>
      <SectionHeading title="CMS ledger" />
      {snapshot?.ledger.length ? snapshot.ledger.map(entry => (
        <ItemRow key={entry.id} icon={WalletIcon} title={entry.title}
          detail={(entry.amount > 0 ? '+' : '') + money(entry.amount) + ' • ' + entry.date} />
      )) : <Notice title="No ledger entries yet." />}
    </Card>
  </Panel></DataState>;
}

type OutletRecord = {id: number; name: string; contact: string; mobile: string; address: string};

export function Outlets() {
  const [outlets, setOutlets] = useState<OutletRecord[]>([]);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

function createOutlet() {
  const errors: string[] = [];

  if (!name.trim()) errors.push('• Outlet name is required');
  if (!contact.trim()) errors.push('• Contact person is required');
  if (!/^\d{10}$/.test(mobile.trim())) errors.push('• Enter a valid 10 digit mobile number');
  if (!address.trim()) errors.push('• Address is required');

  if (errors.length > 0) {
    setError(errors.join('\n'));
    Alert.alert('Please fix these errors', errors.join('\n'));
    return;
  }

  setOutlets(current => [
    {
      id: Date.now(),
      name: name.trim(),
      contact: contact.trim(),
      mobile: mobile.trim(),
      address: address.trim(),
    },
    ...current,
  ]);
  setName('');
  setContact('');
  setMobile('');
  setAddress('');
  setError('');
  setCreating(false);
}

  return <Panel>
    <SectionHeading title="Outlets" action={creating ? 'Cancel' : 'Create outlet'}
      onPress={() => {setCreating(value => !value); setError('');}} />

    <CmsStepIndicator steps={[]} currentIndex={0} />
    {creating && <Card>
      <Copy kind="section">Create outlet</Copy>
      <Field label="Outlet name" placeholder="e.g. Sharma Market Store" value={name} onChangeText={setName} autoCapitalize="words" />
      <Field label="Contact person" placeholder="Full name" value={contact} onChangeText={setContact} autoCapitalize="words" />
      <Field label="Mobile number" placeholder="10 digit mobile number" value={mobile} onChangeText={setMobile} keyboardType="number-pad" maxLength={10} />
      <Field label="Outlet address" placeholder="Street, area, city" value={address} onChangeText={setAddress} multiline />
      {error ? <Notice title={error} error /> : null}
      <Action label="Create outlet" onPress={createOutlet} />
    </Card>}
    <Card>
      <SectionHeading title={'Outlet list (' + outlets.length + ')'} />
      {outlets.length ? outlets.map(outlet => <ItemRow key={outlet.id} icon={Store} title={outlet.name}
        detail={outlet.contact + ' · ' + outlet.mobile + ' · ' + outlet.address} />)
        : <Notice title="No outlets yet. Create an outlet to get started." />}
    </Card>
  </Panel>;
}

const themeLabelKeys = [
  'profile.light', 'profile.everest', 'profile.royal', 'profile.sand',
  'profile.midnight', 'profile.gold',
] as const;

export function Profile({brand = 'Vast CMS', openCeProfile, openLanguages}: {
  brand?: string; openCeProfile?: () => void; openLanguages?: () => void;
}) {
  const p = usePalette();
  const {language, t} = useTranslation();
  const languageName = languageOptions.find(option => option.code === language)?.nativeName ?? language;
  const runtime = useRuntime();
  const {logout: signOut} = useAuth();
  const theme = useCms(state => state.theme);
  const ids = Object.keys(palettes) as ThemeId[];
  const logout = () => Alert.alert(t('auth.logout'), t('profile.logoutConfirm'), [
    {text: t('profile.cancel'), style: 'cancel'},
    {text: t('auth.logout'), style: 'destructive', onPress: () => { void signOut(); }},
  ]);
  const support = (titleKey: TranslationKey, Icon: React.ComponentType<{size?: number; color?: string}>, messageKey: TranslationKey) => (
    <Pressable accessibilityRole="button" onPress={() => Alert.alert(t(titleKey), t(messageKey))}
      style={[premium.support, {backgroundColor: p.surface, borderColor: p.border}]}>
      <Icon size={22} color={p.text} />
      <Text style={[premium.supportText, {color: p.text}]}>{t(titleKey)}</Text>
    </Pressable>
  );
  return <View style={{flex:1,backgroundColor:p.background}}><Panel>
    {openCeProfile &&
      <Pressable accessibilityRole="button"
        onPress={openCeProfile}
        style={[premium.hero, {backgroundColor: p.surface, borderColor: p.border}]}>
        <View style={[premium.logo, {backgroundColor: p.surface, borderColor: p.border, borderWidth: 1, borderRadius: 17}]}><VastBrandMark size={52} /></View>
        <View style={{flex: 1}}>
          <Text style={[premium.brand, {color: p.text}]}>{brand}</Text>
          <Text style={{color: p.textMuted, fontSize: 13}}>{t('ce.profileDetails')}</Text>
        </View>
        <ChevronRight color={p.accent} size={22} />
      </Pressable>
    }
    <View style={premium.heading}><Text style={[premium.headingText,{color:p.text}]}>{t('profile.appearance')}</Text><PaletteIcon color={p.accent}/></View>
    {!openCeProfile && <View style={[premium.hero,{backgroundColor:p.surface,borderColor:p.border}]}><View style={[premium.logo, {backgroundColor: p.surface, borderColor: p.border, borderWidth: 1, borderRadius: 17}]}><VastBrandMark size={52} /></View><View style={{flex:1}}><Text style={[premium.brand,{color:p.text}]}>{brand}</Text><Text style={{color:p.textMuted,fontSize:13}}>{t('profile.system')}</Text></View><ChevronRight color={p.accent} size={22}/></View>}
    <View style={premium.intro}><PaletteIcon color={p.accent}/><View style={{flex:1}}><Text style={[premium.section,{color:p.text}]}>{t('profile.chooseTheme')}</Text><Text style={{color:p.textMuted,fontSize:13}}>{t('profile.themeHint')}</Text></View></View>
    <View style={premium.grid}>{ids.map((id,i)=>{
      const index=visualIndex(palettes[id].label,i); const v=themeVisuals[index]; const selected=id===theme;
      const label = t(themeLabelKeys[index]);
      return <Pressable key={id} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{checked: selected}} onPress={()=>runtime.setTheme(id)} style={[premium.tile,{borderColor:selected?'#F5B900':v.border,borderWidth:selected?2:1,backgroundColor:v.bg}]}>
        <ThemeArtwork index={index}/><View style={premium.tileHeader}><Text numberOfLines={2} style={[premium.tileTitle,{color:v.ink}]}>{label}</Text><View style={[premium.radio,{borderColor:selected?'#F5B900':v.border,backgroundColor:selected?'#F5B900':'transparent'}]}>{selected&&<Text style={{color:'#302000',fontWeight:'900'}}>✓</Text>}</View></View>
        <View style={premium.swatches}>{v.colors.map(c=><View key={c} style={[premium.swatch,{backgroundColor:c}]}/>)}</View>
      </Pressable>;
    })}</View>
    <View style={premium.intro}><HelpCircle size={25} color={p.accent}/><Text style={[premium.section,{color:p.text}]}>{t('profile.preferences')}</Text></View>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('profile.language')}
      onPress={openLanguages}
      style={[premium.languageRow,{backgroundColor:p.surface,borderColor:p.border}]}
    >
      <View>
        <Text style={[premium.languageTitle,{color:p.text}]}>{t('profile.language')}</Text>
        <Text style={[premium.languageValue,{color:p.textMuted}]}>{t('profile.selected').replace('{language}', () => languageName)}</Text>
      </View>
      <Text style={[premium.languageAction,{color:p.accent}]}>›</Text>
    </Pressable>
    <View style={premium.supportRow}>
      {support('profile.privacy', LockKeyhole, 'profile.privacyMissing')}
      {support('profile.help', HelpCircle, 'profile.helpMissing')}
      {support('profile.contact', MailIcon, 'profile.contactMissing')}
    </View>
    <Pressable accessibilityRole="button" onPress={logout} style={[premium.logout,{borderColor:p.accent}]}><Svg pointerEvents="none" width="100%" height="100%" style={StyleSheet.absoluteFill}><Defs><LinearGradient id="button" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFE99D"/><Stop offset="1" stopColor="#D99400"/></LinearGradient></Defs><Rect width="100%" height="100%" fill="url(#button)"/></Svg><LogOut size={21} color="#382400"/><Text style={premium.logoutText}>{t('auth.logout')}</Text></Pressable>
  </Panel></View>;
}
function PaletteIcon({color}: {color:string}) {return <Svg width={28} height={28} viewBox="0 0 24 24"><Path fill={color} d="M12 2a10 10 0 1 0 0 20h1a2 2 0 0 0 1-3.7c-.8-.5-.4-1.8.6-1.8H17A5 5 0 0 0 22 11c0-5-4.5-9-10-9Z"/>{[[7,9],[11,6],[16,8],[18,12]].map(([x,y],i)=><Circle key={i} cx={x} cy={y} r="1.4" fill="#FFFFFF"/>)}</Svg>}
function MailIcon({color='#000',size=22}: {color?:string;size?:number}) {return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><Rect x="3" y="5" width="18" height="14" rx="2"/><Path d="m3 7 9 7 9-7"/></Svg>}
const premium=StyleSheet.create({
 heading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:10},headingText:{fontSize:19,fontWeight:'800',flexShrink:1},hero:{flexDirection:'row',alignItems:'center',gap:14,padding:12,borderWidth:1,borderRadius:22,elevation:2},logo:{width:68,height:68,justifyContent:'center',alignItems:'center'},logoText:{fontSize:30,fontWeight:'900',color:'#754400'},brand:{fontSize:24,fontWeight:'800'},intro:{flexDirection:'row',alignItems:'center',gap:12,marginTop:14,marginBottom:5},section:{fontSize:18,fontWeight:'800'},grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:12},tile:{width:'48%',height:108,borderRadius:17,overflow:'hidden',padding:12,justifyContent:'space-between',elevation:2},tileHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:4},tileTitle:{fontSize:13,fontWeight:'800',flex:1},radio:{width:22,height:22,borderRadius:11,borderWidth:1.5,alignItems:'center',justifyContent:'center'},swatches:{flexDirection:'row',gap:3,marginBottom:9},swatch:{width:17,height:17,borderRadius:9},languageRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderWidth:1,borderRadius:15,padding:14},languageTitle:{fontSize:15,fontWeight:'800'},languageValue:{fontSize:12,marginTop:2},languageAction:{fontSize:18,fontWeight:'800'},supportRow:{flexDirection:'row',gap:9},support:{flex:1,minHeight:72,borderWidth:1,borderRadius:15,alignItems:'center',justifyContent:'center',gap:5,padding:5},supportText:{fontSize:12,fontWeight:'600',textAlign:'center'},logout:{alignSelf:'center',width:'54%',height:48,borderRadius:17,borderWidth:1,overflow:'hidden',flexDirection:'row',alignItems:'center',justifyContent:'center',gap:10,marginVertical:12},logoutText:{fontSize:16,fontWeight:'800',color:'#382400'}
});

const styles = StyleSheet.create({
  flex: {flex: 1},
  header: {width: '100%', maxWidth: maxContentWidth, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', minHeight: hScale(58), gap: wScale(6)},
  badge: {paddingHorizontal: wScale(10), paddingVertical: hScale(7), borderRadius: wScale(11)},
  dot: {position: 'absolute', width: wScale(9), height: hScale(9), borderRadius: wScale(6), right: wScale(9), top: hScale(7), borderWidth: 1},
  iconButton: {width: wScale(37), height: hScale(39), alignItems: 'center', justifyContent: 'center'},
  walletCard: {minHeight: hScale(117), borderRadius: wScale(16), overflow: 'hidden'},
  walletMark: {position: 'absolute', bottom: hScale(-8), right: wScale(-2)},
  walletValueRow: {flexDirection: 'row', alignItems: 'center', gap: wScale(2)},
  balance: {fontSize: wScale(32), lineHeight: hScale(39), fontWeight: '800', letterSpacing: wScale(-0.8), flexShrink: 1},
  compactBalance: {fontSize: wScale(27), lineHeight: hScale(34)},
  ledgerLink: {alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: wScale(4), minHeight: hScale(27)},
  metrics: {flexDirection: 'row'},
  metric: {flex: 1, gap: hScale(4), paddingHorizontal: wScale(8), justifyContent: 'space-between', minWidth: 0},
  stackedMetrics: {gap: hScale(4)},
  stackedMetric: {flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: wScale(6), paddingVertical: hScale(4)},
  metricLeftBorder: {borderLeftWidth: StyleSheet.hairlineWidth},
  metricTopBorder: {borderTopWidth: StyleSheet.hairlineWidth},
  metricLabel: {fontSize: wScale(13), lineHeight: hScale(18), fontWeight: '600', flexShrink: 1},
  metricAmount: {flexShrink: 1},
  summaryRow: {flexDirection: 'row'},
  grid: {flexDirection: 'row', flexWrap: 'wrap', columnGap: wScale(10), rowGap: hScale(10)},
  shortcut: {flexBasis: '47%', flexGrow: 1},
  fullShortcut: {width: '100%'},
  shortcutCard: {minHeight: hScale(68), flexDirection: 'row', alignItems: 'center', gap: wScale(8), padding: wScale(9)},
  item: {flexDirection: 'row', alignItems: 'center', gap: wScale(10), borderTopWidth: StyleSheet.hairlineWidth, minHeight: hScale(55), paddingVertical: hScale(6)},
  rowText: {flex: 1, minWidth: 0},
  iconTile: {width: wScale(38), height: hScale(38), borderRadius: wScale(10), alignItems: 'center', justifyContent: 'center'},
  filters: {flexDirection: 'row', flexWrap: 'wrap', gap: wScale(8)},
  filter: {minHeight: hScale(28), paddingHorizontal: wScale(7), justifyContent: 'center', borderWidth: 1, borderRadius: wScale(16)},
  demoCard: {padding: wScale(8), gap: hScale(4)},
  themeRow: {width: '47%', minHeight: hScale(62), justifyContent: 'space-between', gap: hScale(3), borderWidth: 1, borderRadius: wScale(10), padding: wScale(7), overflow: 'hidden', position: 'relative'},
  themeArtwork: {position: 'absolute', left: 0, right: 0, bottom: 0},
  swatches: {flexDirection: 'row', gap: wScale(3)},
  swatch: {height: hScale(15), width: wScale(15), borderRadius: wScale(9)},
  profileHero: {flexDirection: 'row', alignItems: 'center', gap: wScale(10), padding: wScale(10)},
  avatar: {width: wScale(48), height: hScale(48), borderRadius: wScale(24), alignItems: 'center', justifyContent: 'center'},
  profileIdentity: {flex: 1, gap: hScale(2)},
  roleBadge: {alignSelf: 'flex-start', paddingHorizontal: wScale(9), paddingVertical: hScale(3), borderRadius: wScale(20)},
  version: {textAlign: 'center', paddingTop: hScale(5)},
  profileHeader: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: wScale(4), minWidth: 0},
  headerActions: {flexDirection: 'row', alignItems: 'center', gap: wScale(5)},
  versionBadge: {maxWidth: wScale(105), flexShrink: 1, paddingHorizontal: wScale(6), paddingVertical: hScale(4), borderRadius: wScale(15), borderWidth: 1},
  powerButton: {width: wScale(32), height: hScale(32), borderRadius: wScale(16), borderWidth: 1, alignItems: 'center', justifyContent: 'center'},
  sectionIntro: {gap: hScale(2)},
  themeGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: wScale(10)},
  themeTitleRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: wScale(5)},
  radio: {width: wScale(22), height: hScale(22), borderRadius: wScale(12), borderWidth: 2, alignItems: 'center', justifyContent: 'center'},
  activeBadge: {alignSelf: 'flex-end', paddingHorizontal: wScale(8), paddingVertical: hScale(3), borderRadius: wScale(14)},
  supportGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: wScale(10)},
  supportAction: {width: '23%', minHeight: hScale(38), flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wScale(3), paddingHorizontal: wScale(3), borderWidth: 1, borderRadius: wScale(8)},
});
