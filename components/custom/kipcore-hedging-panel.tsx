'use client';

import { useCallback, useEffect, useRef } from 'react';
import { getAuthInfo } from '@deriv/core';
import type { DerivAccount, AuthState } from '@deriv/core';

type Props = {
  authState: AuthState;
  activeAccount: DerivAccount | null;
};

/** Embeds KIPCORE as a first-class feature and hands it the existing OAuth session. */
export function KipcoreHedgingPanel({ authState, activeAccount }: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  const syncSession = useCallback(() => {
    const frame = frameRef.current;
    if (!frame?.contentWindow) return;
    if (authState !== 'authenticated' || !activeAccount) {
      frame.contentWindow.postMessage({ type: 'KIPCORE_LOGOUT' }, window.location.origin);
      return;
    }
    const auth = getAuthInfo();
    if (!auth?.access_token) {
      frame.contentWindow.postMessage({ type: 'KIPCORE_LOGOUT' }, window.location.origin);
      return;
    }
    frame.contentWindow.postMessage(
      {
        type: 'KIPCORE_AUTH',
        accessToken: auth.access_token,
        appId: process.env.NEXT_PUBLIC_DERIV_APP_ID ?? '',
        account: {
          account_id: activeAccount.account_id,
          account_type: activeAccount.account_type,
          currency: activeAccount.currency,
          balance: activeAccount.balance,
        },
      },
      window.location.origin
    );
  }, [authState, activeAccount]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.addEventListener('load', syncSession);
    syncSession();
    return () => frame.removeEventListener('load', syncSession);
  }, [syncSession]);

  return (
    <div className="w-full min-h-[calc(100dvh-64px)] bg-white">
      {authState !== 'authenticated' || !activeAccount ? (
        <div className="mx-auto mb-3 max-w-7xl rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Log in using the Rise/Fall bot header to activate KIPCORE Hedging. It will use the same Deriv account and session.
        </div>
      ) : null}
      <iframe
        ref={frameRef}
        title="KIPCORE Hedging trading feature"
        src="/kipcore/index.html"
        onLoad={syncSession}
        className="block w-full border-0 bg-white"
        style={{ height: 'calc(100dvh - 64px)', minHeight: 720 }}
        allow="clipboard-read; clipboard-write"
      />
    </div>
  );
}
