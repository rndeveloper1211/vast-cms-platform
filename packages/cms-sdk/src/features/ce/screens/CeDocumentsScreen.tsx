import React, {useCallback, useRef, useState} from 'react';
import {ActivityIndicator, Image, Modal, Pressable, StyleSheet, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import Camera from 'lucide-react-native/icons/camera';
import Images from 'lucide-react-native/icons/images';
import Eye from 'lucide-react-native/icons/eye';
import Upload from 'lucide-react-native/icons/upload';
import FileText from 'lucide-react-native/icons/file-text';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import type {CeProfileDocument} from '../../../api/ceApi';
import {apiErrorMessage} from '../../../api/apiError';
import {useRuntime} from '../../../debug/state';
import {Action, Card, Copy, Notice, Panel, usePalette} from '../../../debug/ui';
import {useTranslation, type TranslationKey} from '../../../i18n';
import {CmsAppBar} from '../../../ui/CmsAppBar';
import VastCmsLogoAnimation from '../components/VastCmsLogoAnimation';
import {CeDocumentReviewStatus} from '../components/CeDocumentReviewStatus';

const documentNames: ReadonlyMap<string, TranslationKey> = new Map([
  ['aadhaar', 'ce.aadhaar'], ['pan', 'ce.pan'], ['other', 'ceDocs.other'], ['photo', 'ceDocs.photo'],
  ['signature', 'ceDocs.signature'], ['securitycheque', 'ceDocs.securityCheque'], ['police', 'ceDocs.police'],
  ['crc', 'ceDocs.crc'], ['declaration', 'ceDocs.declaration'], ['agreement', 'ceDocs.agreement'],
]);

type SelectedImage = {uri: string; name: string; type: string};
type DocumentFeedback = {code: string; message: string; error?: boolean};

export function CeDocumentsScreen({onBack, onGoHome}: {onBack: () => void; onGoHome?: () => void}) {
  const p = usePalette();
  const {t} = useTranslation();
  const {ceApi} = useRuntime();
  const [documents, setDocuments] = useState<CeProfileDocument[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState<Partial<Record<string, SelectedImage>>>({});
  const [preview, setPreview] = useState<{title: string; uri: string}>();
  const [feedback, setFeedback] = useState<DocumentFeedback>();
  const [busy, setBusy] = useState<{code: string; uploading: boolean}>();
  const [uploadingAll, setUploadingAll] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [pickerCode, setPickerCode] = useState<string>();
  const activeOperation = useRef(false);
  
  const loadVersion = useRef(0);

  const loadDocuments = useCallback(async () => {
    const version = ++loadVersion.current;
    setLoadError('');
    try {
      const result = await ceApi.getDocuments();
      if (version !== loadVersion.current) return;
      if (!result.success || !Array.isArray(result.documents)) {
        setLoadError(t('ceDocs.loadError'));
        return;
      }
      setDocuments(result.documents);
    } catch (error) {
      if (version === loadVersion.current) setLoadError(apiErrorMessage(error, t('ceDocs.loadError')));
    }
  }, [ceApi, t]);

  useFocusEffect(useCallback(() => {
    void loadDocuments();
    return () => { ++loadVersion.current; };
  }, [loadDocuments]));

  async function chooseImage(code: string, source: 'camera' | 'gallery') {
    if (activeOperation.current) return;
    setShowReview(false);
    activeOperation.current = true;
    setBusy({code, uploading: false});
    setFeedback(undefined);
    try {
      const pick = source === 'camera' ? launchCamera : launchImageLibrary;
      const result = await pick({mediaType: 'photo', selectionLimit: 1, assetRepresentationMode: 'compatible'});
      if (result.didCancel) return;

      const image = result.assets?.[0];
      if (result.errorCode || !image?.uri || !image.type?.startsWith('image/')) {
        const message = result.errorCode === 'camera_unavailable' ? t('ceDocs.cameraUnavailable')
          : result.errorCode === 'permission' ? t('ceDocs.permissionError') : t('ceDocs.pickError');
        setFeedback({code, message, error: true});
        return;
      }
      const type = image.type;
      const name = image.fileName || `${code}.${type === 'image/jpeg' ? 'jpg' : type.split('/')[1]}`;
      const uri = image.uri;
      setSelected(current => ({...current, [code]: {uri, name, type}}));
    } catch {
      setFeedback({code, message: t('ceDocs.pickError'), error: true});
    } finally {
      activeOperation.current = false;
      setBusy(undefined);
    }
  }

  async function uploadSelectedDocuments() {
    const pending = Object.entries(selected).filter((entry): entry is [string, SelectedImage] => !!entry[1]);
    if (!pending.length || activeOperation.current) return;
    activeOperation.current = true;
    setUploadingAll(true);
    setFeedback(undefined);
    const failed: string[] = [];
    try {
      for (const [code, image] of pending) {
        setBusy({code, uploading: true});
        const form = new FormData();
        form.append('file', image);
        try {
          const result = await ceApi.uploadDocument(code, form);
          if (result?.success === false) failed.push(code);
          else setSelected(current => ({...current, [code]: undefined}));
        } catch {
          failed.push(code);
        }
      }
      await loadDocuments();
      if (failed.length) {
        setFeedback({code: failed[0], message: t('ceDocs.uploadError'), error: true});
      } else {
        setShowReview(true);
      }
    } finally {
      activeOperation.current = false;
      setBusy(undefined);
      setUploadingAll(false);
    }
  }

  const closePreview = () => setPreview(undefined);
  const openPicker = (code: string) => setPickerCode(code);
  const closePicker = () => setPickerCode(undefined);

  const requiredDocuments = documents?.filter(document => document.required) ?? [];
  const uploadedRequired = requiredDocuments.filter(document => document.uploaded).length;
  const progress = requiredDocuments.length ? Math.round((uploadedRequired / requiredDocuments.length) * 100) : 0;

  return (
    <View style={[styles.screen, {backgroundColor: p.background}]}>
      <CmsAppBar includeTopInset title={t('ceDocs.title')} onBack={onBack} />
      <Panel>
        {documents && <View style={[styles.progressCard, {backgroundColor: p.surface, borderColor: p.border}]}>
          <View style={styles.progressHeader}>
            <View style={styles.progressCopy}>
              <Copy kind="label">{t('ceDocs.progressTitle')}</Copy>
              <Copy kind="small" muted>{uploadedRequired}/{requiredDocuments.length} {t('ceDocs.progressSubtitle')}</Copy>
            </View>
            <Copy kind="small" style={{color: p.info, fontWeight: '800'}}>{progress}%</Copy>
          </View>
          <View style={[styles.progressTrack, {backgroundColor: p.infoBackground}]}>
            <View style={[styles.progressFill, {backgroundColor: p.info, width: `${progress}%`}]} />
          </View>
        </View>}
        {!documents && !loadError && 
        <VastCmsLogoAnimation  size={100} speed={3} />
        
        // <ActivityIndicator color={p.accent} accessibilityLabel={t('ceDocs.loading')} style={styles.loading} />
        }
        {!!loadError && <Card>
          <Notice title={loadError} error />
          <Action label={t('ceRecord.retry')} onPress={() => void loadDocuments()} disabled={!!busy} />
        </Card>}
        {documents?.length === 0 && <Card><Copy muted>{t('ceDocs.empty')}</Copy></Card>}
        {documents?.map(document => {
          const code = document.documentCode;
          const nameKey = documentNames.get(code.toLowerCase());
          const title = nameKey ? t(nameKey) : code;
          const review = document.reviewStatus?.trim() ?? '';
          const status = review.toLowerCase();
          const image = selected[code];
          const [label, color, background] = !document.uploaded ? [t('ceDocs.missing'), p.textMuted, p.background]
            : status === 'approved' ? [t('ceRecord.approved'), p.success, p.successBackground]
            : status === 'rejected' ? [t('ceRecord.rejected'), p.danger, p.dangerBackground]
            : status === 'pending' ? [t('ceRecord.pending'), p.warning, p.warningBackground]
            : [review || t('ceDocs.uploaded'), p.info, p.infoBackground];

          return (
            <View key={code} style={[styles.documentCard, {backgroundColor: p.surface, borderColor: p.border}]}>
              <View style={styles.heading}>
                <View style={[styles.icon, {backgroundColor: p.infoBackground}]}><FileText color={p.info} size={18} accessible={false} /></View>
                <View style={styles.name}>
                  <Copy kind="label">{title}</Copy>
                  <Copy kind="small" muted>{t(document.required ? 'ceDocs.required' : 'ceDocs.optional')}</Copy>
                </View>
                <View style={[styles.badge, {backgroundColor: background}]}><Copy kind="small" style={{color}}>{label}</Copy></View>
              </View>
              {image && <>
                <Copy kind="small" muted style={styles.fileName}>{image.name}</Copy>
                <View style={styles.actions}>
                  <View style={styles.action}><Action outline icon={Eye} label={t('ceDocs.viewImage')} disabled={!!busy || uploadingAll}
                    onPress={() => setPreview({title, uri: image.uri})} /></View>
                </View>
              </>}
              {!image && <Pressable accessibilityRole="button" accessibilityLabel={t(document.uploaded ? 'ceDocs.replace' : 'ceDocs.upload')}
                disabled={!!busy || uploadingAll} onPress={() => openPicker(code)} style={({pressed}) => [styles.compactAction, {borderColor: p.primary, opacity: pressed ? 0.7 : 1}]}>
                {document.uploaded ? <RefreshCw color={p.primary} size={15} /> : <Upload color={p.onPrimary} size={15} />}
                <Copy kind="small" style={{color: document.uploaded ? p.primary : p.onPrimary, fontWeight: '800'}}>{t(document.uploaded ? 'ceDocs.replace' : 'ceDocs.upload')}</Copy>
              </Pressable>}
              {feedback?.code === code && <View accessibilityLiveRegion="polite">
                <Copy kind="small" style={{color: feedback.error ? p.danger : p.success}}>{feedback.message}</Copy>
              </View>}
            </View>
          );
        })}
        {Object.values(selected).some(Boolean) && <View style={[styles.finalUpload, {backgroundColor: p.primary}]}>
          <View style={styles.finalUploadCopy}>
            <Copy kind="label" style={{color: p.onPrimary}}>{t('ceDocs.readyTitle')}</Copy>
            <Copy kind="small" style={{color: p.onPrimary, opacity: 0.8}}>{t('ceDocs.readySubtitle')}</Copy>
          </View>
          <Action label={t('ceDocs.uploadAll')} icon={Upload} disabled={uploadingAll}
            busy={uploadingAll} onPress={() => void uploadSelectedDocuments()} />
        </View>}
      </Panel>
      {pickerCode && <Modal transparent visible animationType="slide" onRequestClose={closePicker}>
        <View style={styles.sheetBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closePicker} accessibilityLabel={t('ui.close')} />
          <View style={[styles.pickerSheet, {backgroundColor: p.surface}]}>
            <View style={styles.sheetHandle} />
            <Copy kind="section">{t('ceDocs.chooseSource')}</Copy>
            <Copy kind="small" muted>{t('ceDocs.chooseSourceHint')}</Copy>
            <View style={styles.sheetActions}>
              <View style={styles.action}><Action outline icon={Images} label={t('ceDocs.gallery')} onPress={() => { closePicker(); void chooseImage(pickerCode, 'gallery'); }} /></View>
              <View style={styles.action}><Action outline icon={Camera} label={t('ceDocs.camera')} onPress={() => { closePicker(); void chooseImage(pickerCode, 'camera'); }} /></View>
            </View>
          </View>
        </View>
      </Modal>}
      {preview && <Modal visible animationType="fade" onRequestClose={closePreview}>
        <SafeAreaView style={[styles.screen, {backgroundColor: p.background}]}>
          <CmsAppBar title={preview.title} onBack={closePreview} />
          <Image source={{uri: preview.uri}} style={styles.preview} resizeMode="contain"
            accessible accessibilityLabel={t('ceDocs.viewImage')} />
          <View style={styles.previewFooter}><Action label={t('ui.close')} onPress={closePreview} /></View>
        </SafeAreaView>
      </Modal>}
      <CeDocumentReviewStatus
        modalVisible={showReview && !uploadingAll}
        fullScreen
        onBack={onGoHome ?? onBack}
        onRequestDashboard={() => { setShowReview(false); onGoHome?.(); }}
        primaryColor={p.primary}
      />
      <VastCmsLogoAnimation visible={uploadingAll} size={100} speed={3} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1},
  loading: {marginTop: 24},
  progressCard: {borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 12, gap: 8},
  progressHeader: {flexDirection: 'row', alignItems: 'center'},
  progressCopy: {flex: 1, gap: 1},
  progressTrack: {height: 6, borderRadius: 3, overflow: 'hidden'},
  progressFill: {height: 6, borderRadius: 3},
  documentCard: {borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 10, gap: 8},
  heading: {flexDirection: 'row', alignItems: 'center', gap: 8},
  icon: {width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center'},
  name: {flex: 1},
  badge: {maxWidth: '36%', borderRadius: 10, paddingVertical: 4, paddingHorizontal: 7},
  actions: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  action: {flex: 1, minWidth: 110},
  compactAction: {alignSelf: 'flex-end', minHeight: 38, borderWidth: 1, borderRadius: 10, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 6},
  fileName: {marginLeft: 44},
  sheetBackdrop: {flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(17, 24, 39, 0.4)'},
  pickerSheet: {borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, gap: 7},
  sheetHandle: {width: 42, height: 4, borderRadius: 2, alignSelf: 'center', backgroundColor: '#94A3B8', marginBottom: 5},
  sheetActions: {flexDirection: 'row', gap: 8, marginTop: 7},
  finalUpload: {borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10},
  finalUploadCopy: {flex: 1, gap: 2},
  preview: {flex: 1, width: '100%'},
  previewFooter: {padding: 16},
});
