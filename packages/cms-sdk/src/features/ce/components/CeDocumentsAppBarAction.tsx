import React from 'react';
import FolderOpen from 'lucide-react-native/icons/folder-open';
import {useTranslation} from '../../../i18n';
import {CmsAppBarAction} from '../../../ui/CmsAppBar';

export function CeDocumentsAppBarAction({approvalStatus, onPress}: {
  approvalStatus?: string | null;
  onPress: () => void;
}) {
  const {t} = useTranslation();
  const status = approvalStatus?.trim().toLowerCase();
  if (!status || status === 'approved') return null;
  return <CmsAppBarAction icon={FolderOpen} label={t('ceDocs.open')} onPress={onPress} />;
}
