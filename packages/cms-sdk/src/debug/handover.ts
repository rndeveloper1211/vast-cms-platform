import {useRef, useState} from 'react';
import {Clipboard} from 'react-native';
import type {Collection, Handover, Snapshot} from '../api/client';

export type HandoverDraft = {ids: string[]; amount: number};

export function draftHandover(items: Collection[]): HandoverDraft {
  return {ids: items.map(item => item.id), amount: items.reduce((total, item) => total + item.amount, 0)};
}

export function findSubmittedHandover(snapshot: Snapshot, draft: HandoverDraft): Handover | undefined {
  return snapshot.handovers.find(item =>
    item.amount === draft.amount && item.collectionIds.length === draft.ids.length &&
    draft.ids.every(id => item.collectionIds.includes(id))
  );
}

export function handoverAmountMatches(collections: Collection[], draft: HandoverDraft): boolean {
  const matching = collections.filter(item => item.status === 'Collected' && draft.ids.includes(item.id));
  return draft.ids.length > 0 && matching.length === draft.ids.length &&
    Number.isFinite(draft.amount) && draft.amount > 0 &&
    matching.every(item => Number.isFinite(item.amount) && item.amount > 0) &&
    draftHandover(matching).amount === draft.amount;
}

export function useCopyHandover() {
  const sequence = useRef(0);
  const [toast, setToast] = useState<{id: number; copied: boolean} | null>(null);
  return {
    toast,
    dismiss: () => setToast(null),
    async copy(id: string) {
      const operation = ++sequence.current;
      let copied = false;
      try {
        Clipboard.setString(id);
        copied = (await Clipboard.getString()) === id;
      } catch {
        copied = false;
      }
      if (operation === sequence.current) setToast({id: operation, copied});
    },
  };
}
