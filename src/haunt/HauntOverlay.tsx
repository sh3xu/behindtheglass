import { HorrorText } from '@/components/ui/HorrorText'
import { useHauntContext } from '@/haunt/context'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

export function HauntOverlay() {
  const { whisper, blackout } = useHauntContext()
  const reducedMotion = usePrefersReducedMotion()

  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 bottom-8 z-50 flex justify-center px-4"
        aria-live="polite"
      >
        {whisper ? (
          <p className="liquid-glass liquid-glass-strong max-w-xl px-5 py-3 text-center font-serif text-lg text-foreground">
            <HorrorText text={whisper} />
          </p>
        ) : null}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 bg-[#070606] transition-opacity"
        style={{
          opacity: blackout ? 0.92 : 0,
          transitionDuration: reducedMotion ? '1ms' : blackout ? '420ms' : '700ms',
        }}
      />
    </>
  )
}
