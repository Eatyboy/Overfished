import { useEffect, useRef } from 'react'
import type { Screen } from '../store/gameStore'

const THEME_SRC = `${import.meta.env.BASE_URL}overfished_theme.mp3`
const THEME_VOLUME = 0.5

/**
 * Loops the soundtrack on every screen except the title and the intro: it starts once the player
 * continues past the intro. Going back to the title stops it, so the next game starts the theme from the top.
 */
export function useThemeMusic(screen: Screen) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const playing = screen !== 'title' && screen !== 'intro'

  useEffect(() => {
    let audio = audioRef.current
    if (!audio) {
      audio = new Audio(THEME_SRC)
      audio.loop = true
      audio.volume = THEME_VOLUME
      audioRef.current = audio
    }

    if (!playing) {
      audio.pause()
      audio.currentTime = 0
      return
    }

    // The browser can refuse playback until the page has had a user gesture (e.g. a debug
    // jump on load); if it does, start on the next click or key press instead.
    const el = audio
    const retry = () => void el.play().catch(() => {})
    el.play().catch(() => {
      window.addEventListener('pointerdown', retry, { once: true })
      window.addEventListener('keydown', retry, { once: true })
    })
    return () => {
      window.removeEventListener('pointerdown', retry)
      window.removeEventListener('keydown', retry)
    }
  }, [playing])

  useEffect(() => () => audioRef.current?.pause(), [])
}
