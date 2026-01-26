import '@testing-library/jest-dom'

// Mock Web Speech API for testing
global.SpeechRecognition = class SpeechRecognition {
  start() {}
  stop() {}
  abort() {}
  addEventListener() {}
  removeEventListener() {}
} as any

global.webkitSpeechRecognition = global.SpeechRecognition

global.speechSynthesis = {
  speak: () => {},
  cancel: () => {},
  pause: () => {},
  resume: () => {},
  getVoices: () => [],
  addEventListener: () => {},
  removeEventListener: () => {},
} as any
