import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { AccountProvider } from '../lib/account';
import { ToastProvider } from './Toast';

export function Shell({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AccountProvider>
        <ToastProvider>{children}</ToastProvider>
      </AccountProvider>
    </MotionConfig>
  );
}
