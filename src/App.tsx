import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { BottomNav, type AppTab } from './components/BottomNav.tsx'
import { EmptyTabScreen } from './components/EmptyTabScreen.tsx'
import { MapScreen } from './components/MapScreen.tsx'
import { PassportScreen } from './components/PassportScreen.tsx'
import { PlaceDetail } from './components/PlaceDetail.tsx'
import { SourcesScreen } from './components/SourcesScreen.tsx'
import { TopBar } from './components/TopBar.tsx'
import { ScreenTransition } from './components/motion/MotionPrimitives.tsx'
import { places, type Place } from './data/places.ts'
import { useLang } from './i18n/index.ts'
import { getMascotStage, type CaptureResult } from './lib/progress.ts'
import { useProgress } from './lib/useProgress.ts'

function App() {
  const { lang, setLang, t } = useLang()
  const { progress, registerCapture } = useProgress()
  const [activeTab, setActiveTab] = useState<AppTab>('map')
  const [detailPlaceId, setDetailPlaceId] = useState<string | null>(null)
  const [showSources, setShowSources] = useState(false)
  const [pendingLevelUpAnim, setPendingLevelUpAnim] = useState(false)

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
    return result
  }

  return (
    <div className="flex min-h-dvh w-full justify-center bg-blanco-cal-calido font-sans text-texto">
      <div className="flex h-dvh w-full max-w-[390px] flex-col overflow-hidden bg-blanco-cal shadow-card">
        <TopBar
          lang={lang}
          onChangeLang={setLang}
          isSourcesOpen={showSources}
          onToggleSources={() => setShowSources((prev) => !prev)}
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
                  onCapturePlace={handleCapturePlace}
                  onOpenPlaceDetail={handleOpenPlaceDetail}
                  onOpenPassport={() => handleSelectTab('passport')}
                />
              </ScreenTransition>
            ) : activeTab === 'guide' ? (
              <ScreenTransition key="guide" className="h-full w-full">
                <EmptyTabScreen
                  title={t.tabs.guide}
                  mascotStage={getMascotStage(progress.level)}
                  mascotLabel={t.passport.mascotAlt(
                    t.passport.mascotStages[getMascotStage(progress.level)],
                  )}
                />
              </ScreenTransition>
            ) : (
              <ScreenTransition key="passport" className="h-full w-full">
                <PassportScreen
                  progress={progress}
                  lang={lang}
                  t={t}
                  levelUpActive={pendingLevelUpAnim}
                  onLevelUpAnimationDone={() => setPendingLevelUpAnim(false)}
                  onSelectPlace={handleOpenPlaceDetail}
                />
              </ScreenTransition>
            )}
          </AnimatePresence>
        </main>

        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} t={t} />
      </div>
    </div>
  )
}

export default App
