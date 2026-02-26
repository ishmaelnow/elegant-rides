// Web Audio API sound utilities — no audio files needed

function createContext() {
  return new (window.AudioContext || window.webkitAudioContext)();
}

// One-time "ding" — for rider status notifications
export function playNotificationSound() {
  try {
    const ctx = createContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.6);
  } catch (_) {}
}

// Two quick beeps — used inside the repeated alert loop
function playAlertBeep() {
  try {
    const ctx = createContext();
    [0, 0.18].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 1050;
      gain.gain.setValueAtTime(0.4, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.12);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.12);
    });
  } catch (_) {}
}

// Repeated alert — for driver new ride requests
let _alertInterval = null;

export function startAlertSound() {
  stopAlertSound();
  playAlertBeep();
  _alertInterval = setInterval(playAlertBeep, 2200);
}

export function stopAlertSound() {
  if (_alertInterval) {
    clearInterval(_alertInterval);
    _alertInterval = null;
  }
}
