import {toBands} from './live-effects.ts'

export type SoundSource = 'computer' | 'microphone'
export type Listener = {bands(): number[]; stop(): void}

async function capture(source: SoundSource): Promise<MediaStream> {
  const media = navigator.mediaDevices
  if (source === 'microphone') {
    return media.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: true}})
  }
  // Browsers share sound only together with a picture. The picture is switched off and never read.
  const stream = await media.getDisplayMedia({video: true, audio: true, systemAudio: 'include'} as DisplayMediaStreamOptions)
  if (stream.getAudioTracks().length) return stream
  stream.getTracks().forEach(track => track.stop())
  throw Error('No sound was shared. Press Start again and turn on the sound option in the window that opens.')
}

/** Listens to one sound source the user picks. Nothing is recorded or sent. `ended` runs when sharing stops from outside. */
export async function listen(source: SoundSource, ended: () => void): Promise<Listener> {
  let stream: MediaStream
  try {
    stream = await capture(source)
  } catch (error) {
    if (error instanceof DOMException) {
      throw Error(source === 'microphone' ? 'The browser did not allow the microphone.' : 'No sound was shared.')
    }
    throw error
  }
  const context = new AudioContext()
  const analyser = context.createAnalyser()
  analyser.fftSize = 2048
  analyser.smoothingTimeConstant = 0.72
  const [track] = stream.getAudioTracks()
  context.createMediaStreamSource(new MediaStream([track])).connect(analyser)
  stream.getVideoTracks().forEach(video => { video.enabled = false })
  void context.resume()
  track.onended = ended
  const spectrum = new Uint8Array(analyser.frequencyBinCount)
  return {
    bands() {
      analyser.getByteFrequencyData(spectrum)
      return toBands(spectrum, context.sampleRate)
    },
    stop() {
      track.onended = null
      stream.getTracks().forEach(item => item.stop())
      void context.close().catch(() => {})
    },
  }
}
