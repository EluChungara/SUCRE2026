import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { BottomNav, type AppTab } from './components/BottomNav.tsx'
import { ConfettiBurst } from './components/ConfettiBurst.tsx'
import { DailyFactBanner } from './components/DailyFactBanner.tsx'
import { EvalScreen } from './components/EvalScreen.tsx'
import { GuideScreen } from './components/GuideScreen.tsx'
import { MapScreen } from './components/MapScreen.tsx'
import { PassportScreen } from './components/PassportScreen.tsx'
import { PlaceDetail } from './components/PlaceDetail.tsx'
import { SourcesScreen } from './components/SourcesScreen.tsx'
import { TopBar } from './components/TopBar.tsx'
import { ScreenTransition } from './components/motion/MotionPrimitives.tsx'
import { places, type Place } from './data/places.ts'
import { useLang } from './i18n/index.ts'
import {
  getDailyFact,
  hasSeenDailyFactToday,
  markDailyFactSeenToday,
} from './lib/dailyFact.ts'
import { getMascotStage, type BadgeId, type CaptureResult } from './lib/progress.ts'
import { useOnlineStatus } from './lib/useOnlineStatus.ts'
import { useProgress } from './lib/useProgress.ts'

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
  const { progress, registerCapture } = useProgress()
  const [activeTab, setActiveTab] = useState<AppTab>('map')
  const [detailPlaceId, setDetailPlaceId] = useState<string | null>(null)
  const [focusedMapPlaceId, setFocusedMapPlaceId] = useState<string | null>(null)
  const [showSources, setShowSources] = useState(false)
  const [pendingLevelUpAnim, setPendingLevelUpAnim] = useState(false)
  const [recentUnlockedBadges, setRecentUnlockedBadges] = useState<BadgeId[]>([])
  const [confettiKey, setConfettiKey] = useState(0)
  const [showDailyFact, setShowDailyFact] = useState<boolean>(
    () => !hasSeenDailyFactToday(),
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

  const handleCapturePlace = (place: Place): CaptureResult => {
    const result = registerCapture(place)
    if (result.leveledUp) {
      setPendingLevelUpAnim(true)
    }
    if (result.newBadges.length > 0) {
      setRecentUnlockedBadges(result.newBadges)
    }
    if (result.leveledUp || result.newBadges.length > 0) {
      setConfettiKey((prev) => prev + 1)
    }
    return result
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

  return (
    <div className="flex min-h-dvh w-full justify-center bg-blanco-cal-calido font-sans text-texto">
      <div className="relative flex h-dvh w-full max-w-[390px] flex-col overflow-hidden bg-blanco-cal shadow-card">
        <TopBar
          lang={lang}
          onChangeLang={setLang}
          isSourcesOpen={showSources}
          isOnline={isOnline}
          onToggleSources={() => setShowSources((prev) => !prev)}
          onOpenDailyFact={() => setShowDailyFact(true)}
          t={t}
        />

        <main className="relative min-h-0 flex-1 overflow-hidden">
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
                  levelUpActive={pendingLevelUpAnim}
                  recentlyUnlockedBadges={recentUnlockedBadges}
                  onLevelUpAnimationDone={() => setPendingLevelUpAnim(false)}
                  onSelectPlace={handleOpenPlaceDetail}
                />
              </ScreenTransition>
            )}
          </AnimatePresence>

          <ConfettiBurst triggerKey={confettiKey} />

          <AnimatePresence>
            {showDailyFact && (
              <DailyFactBanner
                fact={dailyFact}
                lang={lang}
                t={t}
                mascotStage={mascotStage}
                onVisitPlace={handleVisitDailyFactPlace}
                onDismiss={handleDismissDailyFact}
              />
            )}
          </AnimatePresence>
        </main>

        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} t={t} />
      </div>
    </div>
  )
}

export default App
