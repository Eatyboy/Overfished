import { Stage } from './components/Stage/Stage'
import { SceneFade } from './components/Stage/SceneFade'
import { TitleScreen } from './components/TitleScreen/TitleScreen'
import { Intro } from './components/Intro/Intro'
import { InspectionDesk } from './components/InspectionDesk/InspectionDesk'
import { DaySummary } from './components/DaySummary/DaySummary'
import { GameOver } from './components/GameOver/GameOver'
import { DebugPanel } from './components/Debug/DebugPanel'
import { useGameStore } from './store/gameStore'
import { useThemeMusic } from './audio/useThemeMusic'

/** The debug panel shows in dev builds, or in any build when the URL has `?debug`. */
const debugEnabled = import.meta.env.DEV || new URLSearchParams(window.location.search).has('debug')

const SCREENS = {
  title: TitleScreen,
  intro: Intro,
  desk: InspectionDesk,
  summary: DaySummary,
  gameOver: GameOver,
}

export default function App() {
  const screen = useGameStore((s) => s.screen)
  const Screen = SCREENS[screen]
  useThemeMusic(screen)

  return (
    <>
      <Stage>
        <Screen />
        <SceneFade />
      </Stage>
      {debugEnabled && <DebugPanel />}
    </>
  )
}
