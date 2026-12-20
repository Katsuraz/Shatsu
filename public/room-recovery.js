export function classifyRoomFailure(status) {
  if (status === 401) return 'session-expired';
  if (status === 404) return 'room-missing';
  if (status >= 500 || status === 0 || status == null) return 'temporary';
  return 'permanent';
}

const RETRY_DELAYS = [1000, 2000, 4000, 8000, 16000, 30000];

export class RoomRecoveryController {
  constructor({ resume, onState, onStatus, onTerminal, schedule = setTimeout, cancel = clearTimeout }) {
    this.resume = resume;
    this.onState = onState;
    this.onStatus = onStatus;
    this.onTerminal = onTerminal;
    this.schedule = schedule;
    this.cancel = cancel;
    this.generation = 0;
    this.pending = null;
    this.retryTimer = null;
    this.retryAttempt = 0;
    this.active = false;
  }

  start() {
    this.generation += 1;
    this.active = true;
    this.retryAttempt = 0;
    this.clearRetry();
    return this.generation;
  }

  clearRetry() {
    if (this.retryTimer !== null) this.cancel(this.retryTimer);
    this.retryTimer = null;
  }

  scheduleRetry(generation) {
    if (!this.active || generation !== this.generation || this.retryTimer !== null) return;
    const delay = RETRY_DELAYS[Math.min(this.retryAttempt, RETRY_DELAYS.length - 1)];
    this.retryAttempt += 1;
    this.retryTimer = this.schedule(() => {
      this.retryTimer = null;
      if (this.active && generation === this.generation) this.recover();
    }, delay);
  }

  stop() {
    this.generation += 1;
    this.active = false;
    this.clearRetry();
    this.pending = null;
    this.retryAttempt = 0;
    this.onStatus('unavailable');
  }

  recover() {
    if (!this.active) return Promise.resolve(false);
    if (this.pending) return this.pending;
    this.clearRetry();
    const generation = this.generation;
    this.onStatus('reconnecting');
    const request = (async () => {
      try {
        const snapshot = await this.resume();
        if (!this.active || generation !== this.generation) return false;
        await this.onState(snapshot);
        if (!this.active || generation !== this.generation) return false;
        this.retryAttempt = 0;
        this.onStatus('connected');
        return true;
      } catch (error) {
        if (!this.active || generation !== this.generation) return false;
        const failure = classifyRoomFailure(error.status);
        if (failure === 'session-expired' || failure === 'room-missing') {
          this.clearRetry();
          this.onStatus(failure);
          this.onTerminal(failure);
        } else {
          this.onStatus('unavailable');
          if (failure === 'temporary') this.scheduleRetry(generation);
        }
        return false;
      } finally {
        if (generation === this.generation) this.pending = null;
      }
    })();
    this.pending = request;
    return request;
  }
}
