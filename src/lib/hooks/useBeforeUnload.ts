import { useEffect } from 'react';

/**
 * Warns the user with the browser's native prompt when they try to close the
 * tab, refresh, or navigate away via the URL bar while there are unsaved changes.
 */
export default function useBeforeUnload(shouldWarn: boolean) {
    useEffect(() => {
        if (!shouldWarn) return;

        const handler = (e: BeforeUnloadEvent) => {
            e.preventDefault();
        };

        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [shouldWarn]);
}
