// =========================================
// ROSE VOICE MODE
// Speech Recognition + Speech Synthesis
// =========================================

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let listening = false;

let onTranscript = () => {};
let onStatusChange = () => {};
let onError = () => {};

// Check browser support
export function isSpeechRecognitionSupported() {
  return Boolean(SpeechRecognition);
}

export function isSpeechSynthesisSupported() {
  return "speechSynthesis" in window;
}

// Initialize voice recognition
export function initializeVoiceMode(callbacks = {}) {
  onTranscript = callbacks.onTranscript || (() => {});
  onStatusChange = callbacks.onStatusChange || (() => {});
  onError = callbacks.onError || (() => {});

  if (!SpeechRecognition) {
    onError("Speech recognition is not supported by this browser.");
    return false;
  }

  recognition = new SpeechRecognition();

  recognition.lang = "en-IN";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    listening = true;
    onStatusChange("listening");
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.trim();

    if (transcript) {
      onTranscript(transcript);
    }
  };

  recognition.onerror = (event) => {
    listening = false;
    onStatusChange("idle");

    onError(event.error);
  };

  recognition.onend = () => {
    listening = false;
    onStatusChange("idle");
  };

  return true;
}

// Start microphone
export function startListening() {
  if (!recognition || listening) return;

  try {
    recognition.start();
  } catch (error) {
    onError(error.message);
  }
}

// Stop microphone
export function stopListening() {
  if (recognition && listening) {
    recognition.stop();
  }
}

// Check listening status
export function isListening() {
  return listening;
}

// Speak assistant response
export function speakText(text) {
  if (!isSpeechSynthesisSupported() || !text) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = "en-IN";
  utterance.rate = 1;
  utterance.pitch = 1;
  utterance.volume = 1;

  window.speechSynthesis.speak(utterance);
}

// Stop speaking
export function stopSpeaking() {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}