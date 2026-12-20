export function classifyRoomFailure(status) {
  if (status === 401) return 'session-expired';
  if (status === 404) return 'room-missing';
  if (status >= 500 || status === 0 || status == null) return 'temporary';
  return 'permanent';
}

export class RoomRecoveryController {
  constructor({ resume, onState, onStatus, onTerminal }) {
    this.resume = resume;
    this.onState = onState;
    this.onStatus = onStatus;
    this.onTerminal = onTerminal;
    this.generation = 0;
    this.pending = null;
    this.active = false;
  }

  start() {
    this.generation += 1;
    this.active = true;
    return this.generation;
  }

  stop() {
    this.generation += 1;
    this.active = false;
    this.pending = null;
    this.onStatus('unavailable');
  }

  recover() {
    if (!this.active) return Promise.resolve(false);
    if (this.pending) return this.pending;
    const generation = this.generation;
    this.onStatus('reconnecting');
    const request = (async () => {
      try {
        const snapshot = await this.resume();
        if (!this.active || generation !== this.generation) return false;
        await this.onState(snapshot);
        this.onStatus('connected');
        return true;
      } catch (error) {
        if (!this.active || generation !== this.generation) return false;
        const failure = classifyRoomFailure(error.status);
        if (failure === 'session-expired' || failure === 'room-missing') {
          this.onStatus(failure);
          this.onTerminal(failure);
        } else {
          this.onStatus(failure === 'temporary' ? 'unavailable' : 'session-expired');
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
