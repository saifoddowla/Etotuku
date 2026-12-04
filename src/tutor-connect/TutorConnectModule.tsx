/**
 * @license
 * Akhanei.Com — Standalone TutorConnect Module Orchestrator
 * Routes cleanly across:
 *   /tutorconnect
 *   /tutorconnect/tutors
 *   /tutorconnect/tuition-board
 *   /tutorconnect/how-it-works
 *   /tutorconnect/verification
 *   /tutorconnect/dashboard
 */

import React, { useState, useEffect, useCallback } from 'react';
import { TutorHeader, type TutorSubRoute } from './components/TutorHeader';
import { TutorFooter } from './components/TutorFooter';
import { TutorHomeView } from './components/TutorHomeView';
import { TutorsDirectoryView } from './components/TutorsDirectoryView';
import { TuitionBoardView } from './components/TuitionBoardView';
import { TutorGuideAndVerificationView } from './components/TutorGuideAndVerificationView';
import { TutorDashboardView } from './components/TutorDashboardView';
import { TutorDetailModal, PostTuitionModal, ApplyTuitionModal } from './components/TutorModals';
import { tutorApi, type TutorFilterParams, type TutorLocationMetaResponse } from './services/tutorApi';
import type { TutorProfile, TuitionPost } from './shared/types';

function resolveTutorSubRouteFromPath(pathname: string): TutorSubRoute {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean.startsWith('/tutorconnect/dashboard')) return 'dashboard';
  if (clean.startsWith('/tutorconnect/tutors')) return 'tutors';
  if (clean.startsWith('/tutorconnect/tuition-board')) return 'tuition-board';
  if (clean.startsWith('/tutorconnect/how-it-works')) return 'how-it-works';
  if (clean.startsWith('/tutorconnect/verification')) return 'verification';
  return 'home';
}

function subRouteToPath(route: TutorSubRoute): string {
  return route === 'home' ? '/tutorconnect' : `/tutorconnect/${route}`;
}

export const TutorConnectModule: React.FC = () => {
  const [subRoute, setSubRoute] = useState<TutorSubRoute>(() =>
    typeof window !== 'undefined' ? resolveTutorSubRouteFromPath(window.location.pathname) : 'home'
  );
  const [meta, setMeta] = useState<TutorLocationMetaResponse | null>(null);
  const [tutors, setTutors] = useState<TutorProfile[]>([]);
  const [posts, setPosts] = useState<TuitionPost[]>([]);
  const [directoryInitialFilters, setDirectoryInitialFilters] = useState<TutorFilterParams>({});

  const [selectedTutorId, setSelectedTutorId] = useState<string | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [applyTargetPost, setApplyTargetPost] = useState<TuitionPost | null>(null);

  const loadPublicData = useCallback(async () => {
    try {
      const [metaRes, tutorsRes, postsRes] = await Promise.all([
        tutorApi.getMetaLocations(),
        tutorApi.getTutors(),
        tutorApi.getPosts()
      ]);
      setMeta(metaRes);
      setTutors(tutorsRes.tutors);
      setPosts(postsRes.posts);
    } catch (err) {
      console.warn('TutorConnect public fetch warning:', err);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const onPop = () => {
      if (window.location.pathname.toLowerCase().startsWith('/tutorconnect')) {
        setSubRoute(resolveTutorSubRouteFromPath(window.location.pathname));
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigateSubRoute = useCallback((nextRoute: TutorSubRoute) => {
    setSubRoute(nextRoute);
    if (typeof window !== 'undefined') {
      const targetUrl = subRouteToPath(nextRoute);
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({ view: 'tutorconnect', subRoute: nextRoute }, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleQuickSearch = useCallback(
    (filters: TutorFilterParams) => {
      setDirectoryInitialFilters(filters);
      navigateSubRoute('tutors');
    },
    [navigateSubRoute]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TutorHeader
        activeSubRoute={subRoute}
        onNavigateSubRoute={navigateSubRoute}
        onOpenPostModal={() => setIsPostModalOpen(true)}
      />

      <main className="flex-1">
        {subRoute === 'home' && (
          <TutorHomeView
            meta={meta}
            tutors={tutors}
            posts={posts}
            onNavigateSubRoute={navigateSubRoute}
            onQuickSearch={handleQuickSearch}
            onSelectTutor={setSelectedTutorId}
            onOpenPostModal={() => setIsPostModalOpen(true)}
            onApplyPost={setApplyTargetPost}
          />
        )}

        {subRoute === 'tutors' && (
          <TutorsDirectoryView
            meta={meta}
            initialFilters={directoryInitialFilters}
            onSelectTutor={setSelectedTutorId}
          />
        )}

        {subRoute === 'tuition-board' && (
          <TuitionBoardView
            meta={meta}
            onOpenPostModal={() => setIsPostModalOpen(true)}
            onApplyPost={setApplyTargetPost}
          />
        )}

        {(subRoute === 'how-it-works' || subRoute === 'verification') && (
          <TutorGuideAndVerificationView
            mode={subRoute}
            onNavigateSubRoute={navigateSubRoute}
            onOpenPostModal={() => setIsPostModalOpen(true)}
          />
        )}

        {subRoute === 'dashboard' && (
          <TutorDashboardView
            meta={meta}
            onOpenPostModal={() => setIsPostModalOpen(true)}
            onRefreshPublic={loadPublicData}
          />
        )}
      </main>

      <TutorFooter
        onNavigateSubRoute={navigateSubRoute}
        onOpenPostModal={() => setIsPostModalOpen(true)}
      />

      <TutorDetailModal tutorId={selectedTutorId} onClose={() => setSelectedTutorId(null)} />

      <PostTuitionModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        meta={meta}
        onCreated={loadPublicData}
      />

      <ApplyTuitionModal
        post={applyTargetPost}
        onClose={() => setApplyTargetPost(null)}
        onApplied={loadPublicData}
      />
    </div>
  );
};
