import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import {
  BackupProgressModal,
  type BackupModalMode,
} from './components/BackupProgressModal.tsx'
import { BottomNav, type AppTab } from './components/BottomNav.tsx'
import { ConfettiBurst } from './components/ConfettiBurst.tsx'
import { DailyFactBanner } from './components/DailyFactBanner.tsx'
import { DinoRevealModal } from './components/DinoRevealModal.tsx'
import { EvalScreen } from './components/EvalScreen.tsx'
import { GuideScreen } from './components/GuideScreen.tsx'
import { MapScreen } from './components/MapScreen.tsx'
import { OnboardingModal } from './components/OnboardingModal.tsx'
import { PassportScreen } from './components/PassportScreen.tsx'
import { PlaceDetail } from './components/PlaceDetail.tsx'
import { SidebarDrawer, SidebarNavContent } from './components/SidebarNav.tsx'
import { SourcesScreen } from './components/SourcesScreen.tsx'
import { TopBar } from './components/TopBar.tsx'
import { ScreenTransition } from './components/motion/MotionPrimitives.tsx'
import { places, type Place } from './data/places.js'
import { useLang } from './i18n/index.js'
import {
  getDailyFact,
  hasSeenDailyFactToday,
  markDailyFactSeenToday,
} from './lib/dailyFact.js'
import {
  loadExplorerProfile,
  saveExplorerProfile,
  type ExplorerProfile,
} from './lib/profile.js'
import {
  getMascotStage,
  type BadgeId,
  type CaptureResult,
  type CaptureType,
} from './lib/progress.js'
import { useOnlineStatus } from './lib/useOnlineStatus.js'
import { useProgress } from './lib/useProgress.js'
import { usePwaInstall } from './lib/usePwaInstall.js'

function isEvalRoute(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  const params = new URLSearchParams(window.location.search)
  return params.get('eval') === '1' || window.location.pathname === '/eval'
}

function App() {
  const [evalMode, setEvalMode] = useState<boolean>(isEvalRoute)
  const { lang, setLang, t } = useLang()
  const isOnline = useOnlineStatus()
  const { progress, registerCapture, replaceProgress } = useProgress()
  const { canPromptInstall, installed, triggerInstall } = usePwaInstall()
  const [profile, setProfile] = useState<ExplorerProfile>(() =>
    loadExplorerProfile(),
  )
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    () => !loadExplorerProfile().onboardingDone,
  )
  const [onboardingStep, setOnboardingStep] = useState<number>(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [backupModalMode, setBackupModalMode] = useState<BackupModalMode | null>(
    null,
  )
  const [activeTab, setActiveTab] = useState<AppTab>('map')
  const [detailPlaceId, setDetailPlaceId] = useState<string | null>(null)
  const [focusedMapPlaceId, setFocusedMapPlaceId] = useState<string | null>(null)
  const [showSources, setShowSources] = useState(false)
  const [pendingLevelUpAnim, setPendingLevelUpAnim] = useState(false)
  const [recentUnlockedBadges, setRecentUnlockedBadges] = useState<BadgeId[]>([])
  const [revealedBadge, setRevealedBadge] = useState<BadgeId | null>(null)
  const [confettiKey, setConfettiKey] = useState(0)
  const [showDailyFact, setShowDailyFact] = useState<boolean>(
    () => loadExplorerProfile().onboardingDone && !hasSeenDailyFactToday(),
  )

  const dailyFact = useMemo(() => getDailyFact(), [])
  const mascotStage = getMascotStage(progress.level)

  const detailPlace: Place | null =
    places.find((place) => place.id === detailPlaceId) ?? null

  const handleSelectTab = (tab: AppTab) => {
    setShowSources(false)
    setDetailPlaceId(null)
    setActiveTab(tab)
  }

  const handleOpenPlaceDetail = (place: Place) => {
    setShowSources(false)
    setDetailPlaceId(place.id)
  }

  const handleCapturePlace = (
    place: Place,
    captureType: CaptureType = 'real',
  ): CaptureResult => {
    const result = registerCapture(place, captureType)
    if (result.leveledUp) {
      setPendingLevelUpAnim(true)
    }
    if (result.newBadges.length > 0) {
      setRecentUnlockedBadges(result.newBadges)
      setRevealedBadge(result.newBadges[0])
    }
    if (result.leveledUp || result.newBadges.length > 0) {
      setConfettiKey((prev) => prev + 1)
    }
    return result
  }

  const handleSaveProfile = (nextProfile: ExplorerProfile) => {
    setProfile(nextProfile)
    saveExplorerProfile(nextProfile)
    setShowOnboarding(false)
    if (!hasSeenDailyFactToday()) {
      setShowDailyFact(true)
    }
  }

  const handleDismissDailyFact = () => {
    markDailyFactSeenToday()
    setShowDailyFact(false)
  }

  const handleVisitDailyFactPlace = (placeId: string) => {
    markDailyFactSeenToday()
    setShowDailyFact(false)
    setShowSources(false)
    setDetailPlaceId(null)
    setActiveTab('map')
    setFocusedMapPlaceId(placeId)
  }

  const handleConsumeFocusedPlace = useCallback(() => {
    setFocusedMapPlaceId(null)
  }, [])

  const handleOpenDinos = () => {
    handleSelectTab('passport')
    window.setTimeout(() => {
      document
        .getElementById('dinos-cal-orcko-section')
        ?.scrollIntoView({ behavior: 'smooth' })
    }, 150)
  }

  const sidebarProps = {
    lang,
    onChangeLang: setLang,
    t,
    profile,
    progress,
    activeTab,
    isSourcesOpen: showSources,
    canInstall: canPromptInstall,
    installed,
    onSelectTab: handleSelectTab,
    onOpenDinos: handleOpenDinos,
    onOpenDailyFact: () => setShowDailyFact(true),
    onOpenSources: () => setShowSources(true),
    onOpenHowToPlay: () => {
      setOnboardingStep(0)
      setShowOnboarding(true)
    },
    onOpenEditProfile: () => {
      setOnboardingStep(3)
      setShowOnboarding(true)
    },
    onOpenSaveBackup: () => setBackupModalMode('save'),
    onOpenRestoreBackup: () => setBackupModalMode('restore'),
    onInstallApp: triggerInstall,
  }

  if (evalMode) {
    return (
      <EvalScreen
        onExit={() => {
          setEvalMode(false)
          if (typeof window !== 'undefined') {
            window.history.replaceState({}, '', '/')
          }
        }}
      />
    )
  }

  const desktopRightPanel = showSources ? (
    <ScreenTransition key="desk-sources" className="h-full w-full">
      <SourcesScreen
        lang={lang}
        t={t}
        onBack={() => setShowSources(false)}
      />
    </ScreenTransition>
  ) : detailPlace ? (
    <ScreenTransition key={`desk-detail-${detailPlace.id}`} className="h-full w-full">
      <PlaceDetail
        key={`desk-${detailPlace.id}-${lang}`}
        place={detailPlace}
        lang={lang}
        t={t}
        onBack={() => setDetailPlaceId(null)}
        onOpenSources={() => setShowSources(true)}
      />
    </ScreenTransition>
  ) : activeTab === 'guide' ? (
    <ScreenTransition key="desk-guide" className="h-full w-full">
      <GuideScreen
        lang={lang}
        t={t}
        mascotStage={mascotStage}
        lazariColor={profile.lazariColor}
        onOpenPlaceDetail={handleOpenPlaceDetail}
        onGoToMap={() => handleSelectTab('map')}
      />
    </ScreenTransition>
  ) : (
    <ScreenTransition key="desk-passport" className="h-full w-full">
      <PassportScreen
        progress={progress}
        lang={lang}
        t={t}
        lazariColor={profile.lazariColor}
        explorerNickname={profile.nickname}
        levelUpActive={pendingLevelUpAnim}
        recentlyUnlockedBadges={recentUnlockedBadges}
        onLevelUpAnimationDone={() => setPendingLevelUpAnim(false)}
        onSelectPlace={handleOpenPlaceDetail}
      />
    </ScreenTransition>
  )

  return (
    <div className="sucre-glass-canvas flex min-h-dvh w-full justify-center font-sans text-texto">
      {/* Contenedor responsivo: 390px en móvil, 3 columnas (sidebar + mapa + panel detalle) en >= 768px */}
      <div className="sucre-glass-canvas relative flex h-dvh w-full max-w-[390px] flex-col overflow-hidden shadow-card md:max-w-none md:flex-row">
        {/* Sidebar fijo a la izquierda en pantallas >= 768px */}
        <aside className="hidden h-full w-64 shrink-0 border-r border-white/60 bg-white/55 shadow-[4px_0_24px_rgba(31,58,95,0.08)] backdrop-blur-xl md:block lg:w-72">
          <SidebarNavContent {...sidebarProps} />
        </aside>

        {/* Columna principal (cabecera + contenido móvil o mapa central en escritorio) */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <TopBar
            lang={lang}
            onChangeLang={setLang}
            isSourcesOpen={showSources}
            isOnline={isOnline}
            onOpenMenu={() => setMenuOpen(true)}
            onToggleSources={() => setShowSources((prev) => !prev)}
            onOpenDailyFact={() => setShowDailyFact(true)}
            t={t}
          />

          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            {/* Móvil (< 768px): vistas conmutables por pestaña */}
            <main className="relative h-full w-full overflow-hidden md:hidden">
              <AnimatePresence mode="wait" initial={false}>
                {showSources ? (
                  <ScreenTransition key="sources" className="h-full w-full">
                    <SourcesScreen
                      lang={lang}
                      t={t}
                      onBack={() => setShowSources(false)}
                    />
                  </ScreenTransition>
                ) : detailPlace ? (
                  <ScreenTransition
                    key={`detail-${detailPlace.id}`}
                    className="h-full w-full"
                  >
                    <PlaceDetail
                      key={`${detailPlace.id}-${lang}`}
                      place={detailPlace}
                      lang={lang}
                      t={t}
                      onBack={() => setDetailPlaceId(null)}
                      onOpenSources={() => setShowSources(true)}
                    />
                  </ScreenTransition>
                ) : activeTab === 'map' ? (
                  <ScreenTransition key="map" className="h-full w-full">
                    <MapScreen
                      lang={lang}
                      t={t}
                      progress={progress}
                      focusedPlaceId={focusedMapPlaceId}
                      onConsumeFocusedPlace={handleConsumeFocusedPlace}
                      onCapturePlace={handleCapturePlace}
                      onOpenPlaceDetail={handleOpenPlaceDetail}
                      onOpenPassport={() => handleSelectTab('passport')}
                    />
                  </ScreenTransition>
                ) : activeTab === 'guide' ? (
                  <ScreenTransition key="guide" className="h-full w-full">
                    <GuideScreen
                      lang={lang}
                      t={t}
                      mascotStage={mascotStage}
                      lazariColor={profile.lazariColor}
                      onOpenPlaceDetail={handleOpenPlaceDetail}
                      onGoToMap={() => handleSelectTab('map')}
                    />
                  </ScreenTransition>
                ) : (
                  <ScreenTransition key="passport" className="h-full w-full">
                    <PassportScreen
                      progress={progress}
                      lang={lang}
                      t={t}
                      lazariColor={profile.lazariColor}
                      explorerNickname={profile.nickname}
                      levelUpActive={pendingLevelUpAnim}
                      recentlyUnlockedBadges={recentUnlockedBadges}
                      onLevelUpAnimationDone={() => setPendingLevelUpAnim(false)}
                      onSelectPlace={handleOpenPlaceDetail}
                    />
                  </ScreenTransition>
                )}
              </AnimatePresence>
            </main>

            {/* Escritorio (>= 768px): mapa grande al centro + panel de detalle a la derecha */}
            <div className="hidden min-h-0 flex-1 overflow-hidden md:flex">
              <div className="relative h-full min-w-0 flex-1 overflow-hidden">
                <MapScreen
                  lang={lang}
                  t={t}
                  progress={progress}
                  focusedPlaceId={focusedMapPlaceId}
                  onConsumeFocusedPlace={handleConsumeFocusedPlace}
                  onCapturePlace={handleCapturePlace}
                  onOpenPlaceDetail={handleOpenPlaceDetail}
                  onOpenPassport={() => handleSelectTab('passport')}
                />
              </div>

              <aside className="h-full w-[380px] shrink-0 overflow-hidden border-l border-white/60 bg-white/55 shadow-[-6px_0_24px_rgba(31,58,95,0.08)] backdrop-blur-xl lg:w-[410px]">
                <AnimatePresence mode="wait" initial={false}>
                  {desktopRightPanel}
                </AnimatePresence>
              </aside>
            </div>
          </div>

          <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} t={t} />
        </div>

        <ConfettiBurst triggerKey={confettiKey} />

        <AnimatePresence>
          {menuOpen && (
            <SidebarDrawer {...sidebarProps} onClose={() => setMenuOpen(false)} />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showOnboarding && (
            <OnboardingModal
              key={`onboard-${onboardingStep}`}
              initialProfile={profile}
              initialStep={onboardingStep}
              t={t}
              onComplete={handleSaveProfile}
              onClose={
                profile.onboardingDone
                  ? () => setShowOnboarding(false)
                  : undefined
              }
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {!showOnboarding && showDailyFact && (
            <DailyFactBanner
              fact={dailyFact}
              lang={lang}
              t={t}
              mascotStage={mascotStage}
              lazariColor={profile.lazariColor}
              onVisitPlace={handleVisitDailyFactPlace}
              onDismiss={handleDismissDailyFact}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {backupModalMode && (
            <BackupProgressModal
              key={`backup-${backupModalMode}`}
              mode={backupModalMode}
              progress={progress}
              t={t}
              onRestore={replaceProgress}
              onClose={() => setBackupModalMode(null)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {revealedBadge && (
            <DinoRevealModal
              badgeId={revealedBadge}
              lang={lang}
              t={t}
              onClose={() => setRevealedBadge(null)}
              onOpenPassport={() => handleSelectTab('passport')}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default App
