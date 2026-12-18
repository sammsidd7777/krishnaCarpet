import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface LeadPopupContext {
  interestedProduct?: string;
  interestedProductName?: string;
  interestedCategory?: string;
  sourcePage?: string;
}

interface UiState {
  leadPopupOpen: boolean;
  leadPopupContext: LeadPopupContext;
  measurementModalOpen: boolean;
}

const POPUP_DISMISS_KEY = 'kc_lead_popup_dismissed_at';

const initialState: UiState = {
  leadPopupOpen: false,
  leadPopupContext: {},
  measurementModalOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openLeadPopup(state, action: PayloadAction<LeadPopupContext | undefined>) {
      state.leadPopupOpen = true;
      state.leadPopupContext = action.payload || {};
    },
    closeLeadPopup(state, action: PayloadAction<{ rememberDismissal?: boolean } | undefined>) {
      state.leadPopupOpen = false;
      if (action.payload?.rememberDismissal && typeof window !== 'undefined') {
        localStorage.setItem(POPUP_DISMISS_KEY, String(Date.now()));
      }
    },
    openMeasurementModal(state) {
      state.measurementModalOpen = true;
    },
    closeMeasurementModal(state) {
      state.measurementModalOpen = false;
    },
  },
});

export function canAutoShowLeadPopup(cooldownHours = 24): boolean {
  if (typeof window === 'undefined') return false;
  const raw = localStorage.getItem(POPUP_DISMISS_KEY);
  if (!raw) return true;
  const dismissedAt = Number(raw);
  if (!Number.isFinite(dismissedAt)) return true;
  return Date.now() - dismissedAt > cooldownHours * 60 * 60 * 1000;
}

export const {
  openLeadPopup,
  closeLeadPopup,
  openMeasurementModal,
  closeMeasurementModal,
} = uiSlice.actions;
export default uiSlice.reducer;
