import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { BottomNav, type AppTab } from './components/BottomNav.tsx'
import { EmptyTabScreen } from './components/EmptyTabScreen.tsx'
import { MapScreen } from './components/MapScreen.tsx'
import { TopBar } from './components/TopBar.tsx'
import { ScreenTransition } from './components/motion/MotionPrimitives.tsx'
import { useLang } from './i18n/index.ts'

function App() {
  const { lang, setLang, t } = useLang()
  const [activeTab, setActiveTab] = useState<AppTab>('map')

  return (
    <div className="flex min-h-dvh w-full justify-center bg-blanco-cal-calido font-sans text-texto">
      <div className="flex h-dvh w-full max-w-[390px] flex-col overflow-hidden bg-blanco-cal shadow-card">
        <TopBar lang={lang} onChangeLang={setLang} t={t} />

        <main className="relative min-h-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            {activeTab === 'map' && (
              <ScreenTransition key="map" className="h-full w-full">
                <MapScreen lang={lang} t={t} />
              </ScreenTransition>
            )}

            {activeTab === 'guide' && (
              <ScreenTransition key="guide" className="h-full w-full">
                <EmptyTabScreen title={t.tabs.guide} />
              </ScreenTransition>
            )}

            {activeTab === 'passport' && (
              <ScreenTransition key="passport" className="h-full w-full">
                <EmptyTabScreen title={t.tabs.passport} />
              </ScreenTransition>
            )}
          </AnimatePresence>
        </main>

        <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} t={t} />
      </div>
    </div>
  )
}

export default App
