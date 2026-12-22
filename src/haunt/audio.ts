export class HauntAudio {
  private context: AudioContext | null = null
  private enabled = false

  setEnabled(enabled: boolean): void {
    this.enabled = enabled
    if (enabled) {
      void this.ensureContext()
    }
  }

  isEnabled(): boolean {
    return this.enabled
  }

  playKnock(count = 3): void {
    if (!this.enabled) {
      return
    }

    void this.ensureContext().then((context) => {
      if (!context) {
        return
      }

      const safeCount = Math.min(4, Math.max(1, count))
      for (let index = 0; index < safeCount; index += 1) {
        this.thud(context, context.currentTime + index * 0.28)
      }
    })
  }

  playWhisper(): void {
    if (!this.enabled) {
      return
    }

    void this.ensureContext().then((context) => {
      if (!context) {
        return
      }

      this.noiseBurst(context, 0.7, 0.045)
    })
  }

  playLunge(): void {
    if (!this.enabled) {
      return
    }

    void this.ensureContext().then((context) => {
      if (!context) {
        return
      }

      this.swell(context)
    })
  }

  dispose(): void {
    if (this.context) {
      void this.context.close()
      this.context = null
    }
  }

  private async ensureContext(): Promise<AudioContext | null> {
    if (!this.enabled) {
      return null
    }

    if (!this.context) {
      this.context = new AudioContext()
    }

    if (this.context.state === 'suspended') {
      await this.context.resume()
    }

    return this.context
  }

  private thud(context: AudioContext, time: number): void {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(92, time)
    oscillator.frequency.exponentialRampToValueAtTime(42, time + 0.16)
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(0.18, time + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(time)
    oscillator.stop(time + 0.24)
  }

  private noiseBurst(context: AudioContext, duration: number, volume: number): void {
    const frameCount = Math.floor(context.sampleRate * duration)
    const buffer = context.createBuffer(1, frameCount, context.sampleRate)
    const data = buffer.getChannelData(0)
    for (let index = 0; index < frameCount; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / frameCount)
    }

    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const gain = context.createGain()
    source.buffer = buffer
    filter.type = 'bandpass'
    filter.frequency.value = 1400
    gain.gain.value = volume
    source.connect(filter)
    filter.connect(gain)
    gain.connect(context.destination)
    source.start()
  }

  private swell(context: AudioContext): void {
    const now = context.currentTime
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.setValueAtTime(48, now)
    oscillator.frequency.exponentialRampToValueAtTime(28, now + 0.7)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.18)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.82)
  }
}
