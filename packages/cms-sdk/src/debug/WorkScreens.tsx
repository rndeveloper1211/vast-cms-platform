import React, {useState} from 'react';
import {Linking, Pressable, StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {ArrowLeftRight, Check, UsersRound} from './icons';
import {apiErrorMessage, classifyHandoverError, type Collection, type Handover, type Snapshot} from '../api/client';
import {useLayout} from '../layout';
import {CmsAlertModal, CmsToast} from '../ui/CmsFeedback';
import {hScale, wScale} from '../theme/ui';
import {draftHandover, findSubmittedHandover, handoverAmountMatches, useCopyHandover, type HandoverDraft} from './handover';
import {CollectionRow, ItemRow} from './PortalScreens';
import type {WorkRoutes} from '../navigation/routes';
import {useCms, useRuntime} from './state';
import {Action, Card, Chip, Copy, DataState, money, Notice, Panel, SectionHeading, useOperation, usePalette} from './ui';

function useCashAction() {
  const runtime = useRuntime();
  const session = useCms(state => state.session);
  const operation = useOperation('Could not save the change. Try again.');
  const [confirmation, confirm] = useState('');

  function submit(action: () => Promise<Snapshot>, message: string) {
    if (!session) {
      return;
    }
    void operation.run(async () => {
      const snapshot = await action();
      runtime.acceptSnapshot(session.accessToken, snapshot);
      confirm(message);
    });
  }
  return {...operation, confirmation, submit};
}

export function Collections({navigation}: NativeStackScreenProps<WorkRoutes, 'Collections'>) {
  const collections = useCms(state => state.snapshot?.collections);
  const readOnly = useCms(state => state.session?.role === 'CE');
  return <DataState><Panel>
    <Card>
      <SectionHeading title="Assigned collections" />
      {collections?.length ? collections.map(item => (
        <CollectionRow key={item.id} item={item} onPress={readOnly ? undefined : () => navigation.navigate('CollectionDetail', {id: item.id})} />
      )) : <Notice title="No assigned collections yet." />}
    </Card>
  </Panel></DataState>;
}

export function CollectionDetail({route, navigation}: NativeStackScreenProps<WorkRoutes, 'CollectionDetail'>) {
  const runtime = useRuntime();
  const item = useCms(state => state.snapshot?.collections.find(entry => entry.id === route.params.id));
  const cash = useCashAction();

  return <DataState><Panel>
    {item ? <Card>
      <Copy kind="section">{item.merchant}</Copy>
      <Copy muted>{item.id}</Copy>
      <Copy kind="title">{money(item.amount)}</Copy>
      <Chip value={item.status} />
      {item.latitude && item.longitude && <Action label="Open route to store" outline onPress={() => navigation.navigate('PickupRoute', {id: item.id})} />}
      {item.status === 'Pending' && <Action label="Confirm collection" busy={cash.busy}
        onPress={() => cash.submit(() => runtime.api.recordCollection(item.id), 'Collection recorded.')} />}
      {!!cash.error && <Notice title={cash.error} error />}
      {!!cash.confirmation && <Notice title={cash.confirmation} />}
    </Card> : <Notice title="This collection is unavailable." />}
  </Panel></DataState>;
}

export function PickupRoute({route}: NativeStackScreenProps<WorkRoutes, 'PickupRoute'>) {
  const item = useCms(state => state.snapshot?.collections.find(entry => entry.id === route.params.id));
  if (!item || item.latitude == null || item.longitude == null) {
    return <Panel><Notice title="Store location is not available." error /></Panel>;
  }

  const destination = `${item.latitude},${item.longitude}`;
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=driving`;

  function openDirections() {
    void Linking.openURL(mapsUrl);
  }

  return <Panel>
    <Card>
      <SectionHeading title="Pickup route" />
      <Copy kind="section">{item.merchant}</Copy>
      <Copy muted>{item.address ?? 'Cash pickup location'}</Copy>
      <Copy kind="small" muted>{`Destination: ${item.latitude.toFixed(5)}, ${item.longitude.toFixed(5)}`}</Copy>
      <Action label="Open directions in Google Maps" onPress={openDirections} />
    </Card>
  </Panel>;
}

function SelectCollection({item, selected, onPress}: {item: Collection; selected: boolean; onPress: () => void}) {
  const p = usePalette();
  const {compact} = useLayout();
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={item.merchant} accessibilityState={{checked: selected}}
    onPress={onPress} style={[styles.choice, {borderColor: p.border}]}>
    <View style={[styles.check, {borderColor: p.accent, backgroundColor: selected ? p.accent : p.surface}]}>
      {selected && <Check size={wScale(15)} color={p.onPrimary} />}
    </View>
    <View style={[styles.choiceText, !compact && styles.choiceTextRow]}>
      <Copy kind="label" style={!compact && styles.flex}>{item.merchant}</Copy>
      <Copy kind="label" style={styles.amount}>{money(item.amount)}</Copy>
    </View>
  </Pressable>;
}

type HandoverDialog =
  | {variant: 'alert'; draft: HandoverDraft}
  | {variant: 'warning'; message: string; refresh?: boolean}
  | {variant: 'error'; draft: HandoverDraft; message: string; checkStatus: boolean}
  | {variant: 'success' | 'pending'; request: Handover};

const reviewAmount = 'Review the selected collections and handover amount.';
const unknownStatus = 'The request status could not be confirmed. Retry to check its status before submitting again.';

export function SubmitHandover({navigation}: NativeStackScreenProps<WorkRoutes, 'SubmitHandover'>) {
  const palette = usePalette();
  const runtime = useRuntime();
  const session = useCms(state => state.session);
  const collections = useCms(state => state.snapshot?.collections);
  const available = collections?.filter(item => item.status === 'Collected') ?? [];
  const [excluded, setExcluded] = useState<string[]>([]);
  const selected = available.filter(item => !excluded.includes(item.id));
  const draft = draftHandover(selected);
  const [dialog, setDialog] = useState<HandoverDialog | null>(null);
  const {busy, run} = useOperation('Could not submit the handover.');

  function submit(attempt: HandoverDraft, checkStatus = false) {
    if (!session) return;
    const {accessToken} = session;
    void run(async () => {
      let checking = checkStatus;
      try {
        if (checking) {
          const snapshot = await runtime.api.snapshot();
          const existing = findSubmittedHandover(snapshot, attempt);
          runtime.acceptSnapshot(accessToken, snapshot);
          if (existing) {
            setDialog({variant: 'success', request: existing});
            return;
          }
          if (!handoverAmountMatches(snapshot.collections, attempt)) {
            setDialog({variant: 'warning', message: reviewAmount});
            return;
          }
          checking = false;
        } else if (!handoverAmountMatches(available, attempt)) {
          setDialog({variant: 'warning', message: reviewAmount});
          return;
        }

        const snapshot = await runtime.api.submitHandover(attempt.ids, attempt.amount);
        const submitted = findSubmittedHandover(snapshot, attempt);
        runtime.acceptSnapshot(accessToken, snapshot);
        setDialog(submitted
          ? {variant: 'success', request: submitted}
          : {variant: 'error', draft: attempt, message: unknownStatus, checkStatus: true});
      } catch (error) {
        const failure = classifyHandoverError(error);
        if (!checking && failure === 'review') {
          setDialog({variant: 'warning', message: apiErrorMessage(error, reviewAmount), refresh: true});
        } else {
          const needsStatus = checking || failure === 'uncertain';
          setDialog({
            variant: 'error', draft: attempt, checkStatus: needsStatus,
            message: needsStatus ? unknownStatus : apiErrorMessage(error, 'Could not submit the handover. Try again.'),
          });
        }
      }
    });
  }

  function dismiss() {
    if (busy) return;
    if (dialog?.variant === 'warning' && dialog.refresh) void runtime.refresh();
    setDialog(null);
  }

  function feedback() {
    if (!dialog) return null;
    const common = {palette, visible: true, onDismiss: dismiss, dismissDisabled: busy};
    switch (dialog.variant) {
      case 'alert':
        return <CmsAlertModal {...common} variant="alert" title="Confirm cash handover"
          message="Submit the selected cash collections for distributor review." amount={money(dialog.draft.amount)}
          primaryAction={{label: 'Submit', busy, onPress: () => submit(dialog.draft)}}
          secondaryAction={{label: 'Cancel', disabled: busy, onPress: dismiss}} />;
      case 'warning':
        return <CmsAlertModal {...common} variant="warning" title="Review handover amount" message={dialog.message}
          primaryAction={{label: 'Review amount', onPress: dismiss}} />;
      case 'error':
        return <CmsAlertModal {...common} variant="error" title="Could not confirm handover" message={dialog.message}
          primaryAction={{label: 'Retry', busy, onPress: () => submit(dialog.draft, dialog.checkStatus)}}
          secondaryAction={{label: 'Close', disabled: busy, onPress: dismiss}} />;
      case 'success':
        return <CmsAlertModal {...common} variant="success" title="Handover submitted"
          message={dialog.request.status === 'Pending'
            ? 'Your request was received and is awaiting distributor approval.'
            : 'Your request was received and has been reconciled.'}
          amount={money(dialog.request.amount)}
          primaryAction={{label: 'Done', onPress: () => {
            if (dialog.request.status === 'Pending') setDialog({variant: 'pending', request: dialog.request});
            else dismiss();
          }}} />;
      case 'pending':
        return <CmsAlertModal {...common} variant="pending" title="Approval pending"
          message={'Request ' + dialog.request.id + ' is awaiting distributor approval.'}
          amount={money(dialog.request.amount)}
          primaryAction={{label: 'View request', onPress: () => {
            dismiss();
            navigation.replace('HandoverDetail', {id: dialog.request.id});
          }}} />;
    }
  }

  return <>
    <DataState><Panel>
      <Card>
        <SectionHeading title="Cash ready for handover" />
        {available.length ? <>
          {available.map(item => <SelectCollection key={item.id} item={item} selected={!excluded.includes(item.id)}
            onPress={() => setExcluded(current => current.includes(item.id) ? current.filter(id => id !== item.id) : [...current, item.id])} />)}
          <Copy kind="section">{'Total ' + money(draft.amount)}</Copy>
          <Action label="Confirm handover" disabled={busy} onPress={() => setDialog(handoverAmountMatches(available, draft)
            ? {variant: 'alert', draft}
            : {variant: 'warning', message: reviewAmount})} />
        </> : <Notice title="No collected cash is available for handover." />}
      </Card>
    </Panel></DataState>
    {feedback()}
  </>;
}

function HandoverList({items, onPress}: {items: Handover[]; onPress: (item: Handover) => void}) {
  return items.length ? items.map(item => <ItemRow key={item.id} icon={ArrowLeftRight} title={'Handover ' + item.id}
    detail={money(item.amount) + ' • ' + item.date} status={item.status} onPress={() => onPress(item)} />)
    : <Notice title="No handovers to show." />;
}

export function Handovers({navigation, route}: NativeStackScreenProps<WorkRoutes, 'Handovers' | 'Reconciliation'>) {
  const pendingOnly = route.name === 'Reconciliation';
  const handovers = useCms(state => state.snapshot?.handovers);
  const items = (handovers ?? []).filter(item => !pendingOnly || item.status === 'Pending');
  return <DataState><Panel>
    <Card>
      <SectionHeading title={pendingOnly ? 'Pending reconciliation' : 'Cash handovers'} />
      <HandoverList items={items} onPress={item => navigation.navigate('HandoverDetail', {id: item.id})} />
    </Card>
  </Panel></DataState>;
}

export function HandoverDetail({route}: NativeStackScreenProps<WorkRoutes, 'HandoverDetail'>) {
  const palette = usePalette();
  const runtime = useRuntime();
  const role = useCms(state => state.session?.role);
  const item = useCms(state => state.snapshot?.handovers.find(entry => entry.id === route.params.id));
  const cash = useCashAction();
  const clipboard = useCopyHandover();

  return <View style={styles.flex}><DataState><Panel>
    {item ? <Card>
      <Copy kind="section">Handover {item.id}</Copy>
      <Copy kind="title">{money(item.amount)}</Copy>
      <Copy muted>{item.collectionIds.length} collections • {item.date}</Copy>
      <Chip value={item.status} />
      <Action label="Copy request" outline onPress={() => void clipboard.copy(item.id)} />
      {role === 'Distributor' && item.status === 'Pending' && <Action label="Reconcile handover" busy={cash.busy}
        onPress={() => cash.submit(() => runtime.api.reconcile(item.id), 'Handover reconciled.')} />}
      {!!cash.error && <Notice title={cash.error} error />}
      {!!cash.confirmation && <Notice title={cash.confirmation} />}
    </Card> : <Notice title="This handover is unavailable." />}
  </Panel></DataState>
  {clipboard.toast && <CmsToast key={clipboard.toast.id} visible palette={palette} bottomOffset={0}
    message={clipboard.toast.copied ? 'Request copied' : 'Could not copy request'}
    variant={clipboard.toast.copied ? 'copied' : 'error'} onDismiss={clipboard.dismiss} />}
  </View>;
}

export function Team() {
  const team = useCms(state => state.snapshot?.team);
  return <DataState><Panel><Card>
    <SectionHeading title="RCE team" />
    {team?.length ? team.map(member => <ItemRow key={member.id} icon={UsersRound}
      title={member.name} detail={member.assigned + ' assigned collections'} />) : <Notice title="No team members." />}
  </Card></Panel></DataState>;
}

export function Notifications() {
  const items = useCms(state => state.snapshot?.activity?.filter(item => item.status === 'Pending'));
  return <DataState><Panel><Card>
    <SectionHeading title="Pending activity" />
    {items?.length ? items.map(item => <ItemRow key={item.id} icon={ArrowLeftRight}
      title={item.title} detail={item.date} status={item.status} />) : <Notice title="No new notifications." />}
  </Card></Panel></DataState>;
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  choice: {flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: hScale(11), gap: wScale(8)},
  choiceText: {flex: 1, minWidth: 0, gap: 3},
  choiceTextRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  amount: {flexShrink: 1},
  check: {width: wScale(22), height: hScale(22), borderWidth: 1, borderRadius: wScale(5), alignItems: 'center', justifyContent: 'center'},
});
