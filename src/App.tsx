import { useEffect, useState } from 'react';
import ClassicSimulator from './pages/ClassicSimulator';
import NewWorkbench from './pages/NewWorkbench';

function normalizePath(pathname: string): '/' | '/new' {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return clean === '/new' ? '/new' : '/';
}

export function App() {
  const [route, setRoute] = useState<'/' | '/new'>(() =>
    normalizePath(window.location.pathname)
  );

  useEffect(() => {
    const onPop = () => setRoute(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (target: '/' | '/new') => {
    if (route === target) return;
    window.history.pushState({}, '', target);
    setRoute(target);
  };

  if (route === '/new') {
    return <NewWorkbench onNavigateClassic={() => navigate('/')} />;
  }

  return <ClassicSimulator onNavigateNew={() => navigate('/new')} />;
}

export default App;
