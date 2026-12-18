import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { useGetPublicSettingsQuery, useTrackVisitMutation } from '../../store/api/baseApi';
import { useAppDispatch } from '../../store';
import { canAutoShowLeadPopup, openLeadPopup } from '../../store/slices/uiSlice';

const SESSION_KEY = 'kc_visitor_session_id';

function getOrCreateSessionId() {
  if (typeof window === 'undefined') return 'ssr';
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function VisitorTracker() {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const [trackVisit] = useTrackVisitMutation();
  const { data: settingsRes } = useGetPublicSettingsQuery();

  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return;
    trackVisit({
      sessionId: getOrCreateSessionId(),
      path: location.pathname,
      title: document.title,
      entityType: 'page',
      referrer: document.referrer || '',
    }).catch(() => {});
  }, [location.pathname, trackVisit]);

  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return;
    const popupCfg = settingsRes?.data?.leadPopupConfig;
    if (popupCfg && popupCfg.enabled === false) return;

    const delayMs = ((popupCfg?.delaySeconds as number) || 25) * 1000;
    const cooldownHours = (popupCfg?.cooldownHours as number) || 24;

    if (!canAutoShowLeadPopup(cooldownHours)) return;

    const timer = window.setTimeout(() => {
      if (canAutoShowLeadPopup(cooldownHours)) {
        dispatch(openLeadPopup({ sourcePage: location.pathname }));
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [dispatch, location.pathname, settingsRes]);

  return null;
}
