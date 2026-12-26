import { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { load } from './store.js';
import './styles.css';

const Admin = lazy(() => import('./Admin.jsx'));
const wantsAdmin = () => location.hash === '#admin' || /\/admin\/?$/.test(location.pathname);

function Root() {
  const [admin, setAdmin] = useState(wantsAdmin), [content, setContent] = useState(null);
  useEffect(() => { const f = () => setAdmin(wantsAdmin()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { load().then(setContent); }, []);
  if (!content) return null;
  return admin ? <Suspense fallback={null}><Admin content={content} onSaved={setContent} /></Suspense> : <App content={content} />;
}
createRoot(document.getElementById('root')).render(<Root />);
