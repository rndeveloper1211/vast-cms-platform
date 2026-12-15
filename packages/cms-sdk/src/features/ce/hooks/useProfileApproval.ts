import {useCallback} from 'react';
import {AppState} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {useCms, useRuntime} from '../../../debug/state';

// Check pending approvals without reloading the form or overwriting unsaved edits.
export function useProfileApproval(profileStatus?: string | null) {
  const runtime = useRuntime();
  const latest = useCms(state => state.ceProfileStatus?.ApprovalStatus);
  const pending = profileStatus?.trim().toLowerCase().includes('pending');
  const approved = pending && latest?.trim().toLowerCase() === 'approved';

  useFocusEffect(useCallback(() => {
    if (!pending || approved) return;
    const refresh = () => {
      if (AppState.currentState === 'active') {
        void runtime.refreshCeProfileStatus().catch(() => {
          // Keep the loaded profile visible and retry on the next check.
        });
      }
    };
    const timer = setInterval(refresh, 30000);
    const listener = AppState.addEventListener('change', refresh);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, [pending, approved, runtime]));

  return approved ? latest : profileStatus;
}
