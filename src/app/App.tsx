import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Header, BottomNav, Footer } from '../components/Shell';
import Intro from '../features/Intro';
import { FoodArt } from '../components/FoodArt';
import Home from '../features/Home';
import { GoogleHandoff } from '../components/GoogleHandoff';
import { session } from '../lib/storage';
import { business } from '../data/business';
import { setTable } from '../lib/table';
import { useI18n } from '../i18n/I18n';
import { getLatestActiveOrder } from '../lib/orderApi';
import { formatToken, type RecentOrderRef } from '../lib/orderTypes';
import { useEngage } from '../lib/engage';
import { EngageProvider } from '../components/EngageProvider';
import { formatINR } from '../lib/money';
import { useE } from '../i18n/engage';

const Menu = lazy(() => import('../features/Menu'));
const Dish = lazy(() => import('../features/Dish'));
const Craving = lazy(() => import('../features/Craving'));
const Tray = lazy(() => import('../features/Tray'));
const OrderToken = lazy(() => import('../features/OrderToken'));
const Dining = lazy(() => import('../features/Dining'));
const DiningFeedback = lazy(() => import('../features/DiningFeedback'));
const Counter = lazy(() => import('../features/Counter'));
const Review = lazy(() => import('../features/Review'));
const Privacy = lazy(() => import('../features/Privacy'));

function QrResolve() {
  const { token = '' } = useParams();
  const table = /^[a-z0-9-]{6,64}$/i.test(token) ? business.tables[token] : undefined;
  setTable(table ?? null); // invalid / revoked token → generic site, context cleared
  return <Navigate to="/menu" replace />;
}

function NotFound() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="mx-auto w-40"><FoodArt art={{ kind: 'can', flavour: 'strawberry' }} /></div>
      <h1 className="h-display mt-4 text-3xl">{t('not_found')}</h1>
      <Link to="/" className="btn-red mt-6">{t('go_home')}</Link>
    </div>
  );
}

function ActiveTokenPill() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const [active, setActive] = useState<RecentOrderRef | null>(null);
  const { session: visit } = useEngage();
  const e = useE();

  useEffect(() => {
    setActive(getLatestActiveOrder());
  }, [pathname]);

  if (visit?.status === 'open' && visit.orders.some((o) => o.status !== 'cancelled')) {
    if (pathname.startsWith('/s/') || pathname === '/tray') return null;
    return (
      <Link to={`/s/${visit.id}`} className="fixed bottom-20 right-4 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-char px-4 py-2.5 text-sm font-extrabold text-cream shadow-lift tap md:bottom-5">
        <span className="h-2 w-2 animate-pulse rounded-full bg-amber" />{e('my_table')} · {formatINR(visit.bill.total_paise)}<ArrowRight className="h-3.5 w-3.5 text-amber" />
      </Link>
    );
  }
  if (!active || pathname.startsWith('/s/') || pathname.startsWith('/order') || pathname.startsWith('/counter') || pathname === '/tray') {
    return null;
  }

  return (
    <Link
      to={`/order/${active.id}`}
      className="fixed bottom-20 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-char px-4 py-2.5 text-xs font-extrabold text-cream shadow-lift tap md:bottom-5"
    >
      <span className="h-2 w-2 animate-pulse rounded-full bg-amber" />
      <span>{t('ord_active_pill')} <span className="h-num tracking-wide">{formatToken(active.token_no)}</span></span>
      <ArrowRight className="h-3.5 w-3.5 text-amber" />
    </Link>
  );
}

export default function App() {
  const loc = useLocation();
  const [intro, setIntro] = useState(() => loc.pathname === '/' && !session.get('intro'));
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  const isCounter = loc.pathname.startsWith('/counter');
  const focus = loc.pathname === '/review' || loc.pathname === '/craving' || isCounter;
  const done = () => { session.set('intro', '1'); setIntro(false); };

  if (isCounter) {
    return (
      <Suspense fallback={<div className="grid min-h-dvh place-items-center bg-cream"><div className="h-10 w-10 animate-spin rounded-full border-4 border-red border-t-transparent" /></div>}>
        <Routes>
          <Route path="/counter" element={<Counter />} />
          <Route path="/counter/*" element={<Counter />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <EngageProvider>
    <div className="min-h-dvh">
      <AnimatePresence>{intro && <Intro onDone={done} />}</AnimatePresence>
      <Header />
      <main id="main" className={focus || loc.pathname === '/' ? '' : 'pb-12'}>
        <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-10"><div className="h-40 animate-pulse rounded-3xl bg-line/50" /></div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/q/:token" element={<QrResolve />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/menu/:slug" element={<Dish />} />
            <Route path="/craving" element={<Craving />} />
            <Route path="/tray" element={<Tray />} />
            <Route path="/order" element={<OrderToken />} />
            <Route path="/order/:id" element={<OrderToken />} />
            <Route path="/s/:id" element={<Dining />} />
            <Route path="/s/:id/feedback" element={<DiningFeedback />} />
            <Route path="/counter" element={<Counter />} />
            <Route path="/review" element={<Review />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <ActiveTokenPill />
      {!focus && <Footer />}
      {!focus && <BottomNav />}
      <GoogleHandoff />
    </div>
    </EngageProvider>
  );
}
