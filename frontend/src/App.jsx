import { Suspense } from 'react';
import AppRoutes from './app/app.Routes';
import { PageLoader } from './shared/components/Loader';

export default function App() {
  // Har page alag chunk hai (React.lazy); load hote waqt loader dikhta hai
  return (
    <Suspense fallback={<PageLoader />}>
      <AppRoutes />
    </Suspense>
  );
}
