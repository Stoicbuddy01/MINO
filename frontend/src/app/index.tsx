import ErrorBoundary from '@components/ErrorBoundary';
import { AppProviders } from '@/app/providers';

/**
 * Root application component.
 * Wraps entire app with:
 * - Error boundary for component errors
 * - All providers (router, queries, theme, motion)
 */
export function App() {
  return (
    <ErrorBoundary>
      <AppProviders />
    </ErrorBoundary>
  );
}

export default App;
