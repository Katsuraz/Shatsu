import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomRecoveryController, classifyRoomFailure } from '../public/room-recovery.js';

test('classifies terminal and transient room failures', () => {
  assert.equal(classifyRoomFailure(401), 'session-expired');
  assert.equal(classifyRoomFailure(404), 'room-missing');
  assert.equal(classifyRoomFailure(503), 'temporary');
  assert.equal(classifyRoomFailure(0), 'temporary');
  assert.equal(classifyRoomFailure(403), 'permanent');
});

test('serializes recovery and applies the authoritative snapshot once', async () => {
  let resolveResume;
  let calls = 0;
  const states = [], statuses = [];
  const controller = new RoomRecoveryController({
    resume: () => { calls += 1; return new Promise(resolve => { resolveResume = resolve; }); },
    onState: snapshot => states.push(snapshot),
    onStatus: status => statuses.push(status),
    onTerminal: () => assert.fail('unexpected terminal failure')
  });
  controller.start();
  const first = controller.recover();
  const second = controller.recover();
  assert.equal(first, second);
  assert.equal(calls, 1);
  resolveResume({ state: { code: 'ABCDEFGH', playback: { revision: 4 } } });
  assert.equal(await first, true);
  assert.equal(states.length, 1);
  assert.equal(states[0].state.playback.revision, 4);
  assert.deepEqual(statuses, ['reconnecting', 'connected']);
});

test('leaving while recovery is pending discards its stale result', async () => {
  let resolveResume;
  const states = [], statuses = [];
  const controller = new RoomRecoveryController({
    resume: () => new Promise(resolve => { resolveResume = resolve; }),
    onState: snapshot => states.push(snapshot),
    onStatus: status => statuses.push(status),
    onTerminal: () => assert.fail('unexpected terminal failure')
  });
  controller.start();
  const pending = controller.recover();
  controller.stop();
  resolveResume({ state: { code: 'ABCDEFGH' } });
  assert.equal(await pending, false);
  assert.equal(states.length, 0);
  assert.deepEqual(statuses, ['reconnecting', 'unavailable']);
});

test('temporary failures retry with bounded exponential backoff and reset on success', async () => {
  const timers = [];
  const delays = [];
  let attempts = 0;
  const controller = new RoomRecoveryController({
    resume: async () => {
      attempts += 1;
      if (attempts < 3) { const error = new Error('offline'); error.status = 503; throw error; }
      return { state: { code: 'ABCDEFGH' } };
    },
    onState: () => {},
    onStatus: () => {},
    onTerminal: () => assert.fail('unexpected terminal failure'),
    schedule: (callback, delay) => { delays.push(delay); const timer = { callback, cancelled: false }; timers.push(timer); return timer; },
    cancel: timer => { timer.cancelled = true; }
  });
  controller.start();
  assert.equal(await controller.recover(), false);
  assert.deepEqual(delays, [1000]);
  timers[0].callback();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(attempts, 2);
  assert.deepEqual(delays, [1000, 2000]);
  timers[1].callback();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(attempts, 3);
  assert.equal(controller.retryAttempt, 0);
  assert.equal(controller.retryTimer, null);
});

test('manual recovery replaces a scheduled retry and stop cancels it', async () => {
  const timers = [];
  const controller = new RoomRecoveryController({
    resume: async () => { const error = new Error('offline'); error.status = 503; throw error; },
    onState: () => {},
    onStatus: () => {},
    onTerminal: () => {},
    schedule: (callback, delay) => { const timer = { callback, delay, cancelled: false }; timers.push(timer); return timer; },
    cancel: timer => { timer.cancelled = true; }
  });
  controller.start();
  await controller.recover();
  assert.equal(timers[0].delay, 1000);
  await controller.recover();
  assert.equal(timers[0].cancelled, true);
  controller.stop();
  assert.equal(timers[1].cancelled, true);
  assert.equal(controller.retryTimer, null);
});

test('expired room and rejected session stop recovery without retrying', async () => {
  for (const [status, expected] of [[404, 'room-missing'], [401, 'session-expired']]) {
    const statuses = [], terminal = [];
    const timers = [];
    const controller = new RoomRecoveryController({
      resume: async () => { const error = new Error('gone'); error.status = status; throw error; },
      onState: () => assert.fail('unexpected state'),
      onStatus: value => statuses.push(value),
      onTerminal: value => terminal.push(value),
      schedule: (callback, delay) => { timers.push({ callback, delay }); return timers.length; },
      cancel: () => {}
    });
    controller.start();
    assert.equal(await controller.recover(), false);
    assert.deepEqual(statuses, ['reconnecting', expected]);
    assert.deepEqual(terminal, [expected]);
    assert.equal(timers.length, 0);
  }
});
