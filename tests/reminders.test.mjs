import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// A small in-memory stand-in for the extension APIs the scheduler uses. It is
// installed before the module loads because browser.js picks its namespace
// at import time.
const state = { storage: new Map(), alarms: new Map(), notifications: new Set(), windows: new Set(), nextWindow: 1 };
globalThis.chrome = {
  runtime: { getURL: (path) => `chrome-extension://test/${path}` },
  i18n: { getUILanguage: () => 'en-US' },
  storage: {
    local: {
      async get(key) { return state.storage.has(key) ? { [key]: structuredClone(state.storage.get(key)) } : {}; },
      async set(items) { for (const [k, v] of Object.entries(items)) state.storage.set(k, structuredClone(v)); },
      async remove(key) { state.storage.delete(key); }
    }
  },
  alarms: {
    async create(name, info) { state.alarms.set(name, info); },
    async clear(name) { return state.alarms.delete(name); },
    async get(name) { return state.alarms.has(name) ? { name, ...state.alarms.get(name) } : undefined; }
  },
  notifications: {
    async getPermissionLevel() { return 'granted'; },
    async create(id, options) { state.notifications.add(id); state.lastNotification = options; return id; },
    async clear(id) { return state.notifications.delete(id); }
  },
  windows: {
    async create(options) { const id = state.nextWindow++; state.windows.add(id); state.lastWindow = options; return { id }; },
    async remove(id) { if (!state.windows.delete(id)) throw new Error('No window'); }
  }
};

const { dhikrCollection, meaningFor, virtueFor } = await import('../shared/dhikr.js');
const { I18N, quote } = await import('../shared/i18n.js');
const { gradeLabel, sourceLabel } = await import('../shared/sources.js');
const {
  isValidInterval,
  applyReminderSettings,
  getReminderSettings,
  restoreReminders,
  handleReminderAlarm
} = await import('../shared/reminders.js');

beforeEach(() => {
  state.storage.clear();
  state.alarms.clear();
  state.notifications.clear();
  state.windows.clear();
});

test('isValidInterval accepts whole seconds from 30 to 3600', () => {
  for (const ok of [30, 60, 900, 3600]) assert.equal(isValidInterval(ok), true);
  for (const bad of [29, 3601, 0, -5, 45.5, '60', NaN, null, undefined]) assert.equal(isValidInterval(bad), false);
});

test('enabling stores the settings and schedules an alarm at the interval', async () => {
  await applyReminderSettings({ notificationsEnabled: true, interval: 30, mode: 'popup' });
  assert.deepEqual(await getReminderSettings(), { notificationsEnabled: true, interval: 30, mode: 'popup' });
  assert.deepEqual(state.alarms.get('dhikr-reminder'), { delayInMinutes: 0.5, periodInMinutes: 0.5 });
});

test('with the default interval a reminder is gone long before the next one', async () => {
  const defaults = await getReminderSettings();
  await applyReminderSettings({ ...defaults, notificationsEnabled: true });
  await handleReminderAlarm({ name: 'dhikr-reminder' });
  const next = state.alarms.get('dhikr-reminder').periodInMinutes;
  const gone = state.alarms.get('dhikr-dismiss').delayInMinutes;
  assert.ok(next >= 10 * gone, `one every ${next} minutes, each up for ${gone}`);
});

test('changing only the mode keeps the running schedule', async () => {
  await applyReminderSettings({ notificationsEnabled: true, interval: 300, mode: 'notification' });
  state.alarms.set('dhikr-reminder', { marker: 'original' });
  await applyReminderSettings({ notificationsEnabled: true, interval: 300, mode: 'popup' });
  assert.deepEqual(state.alarms.get('dhikr-reminder'), { marker: 'original' });
  assert.equal((await getReminderSettings()).mode, 'popup');
});

test('invalid settings are refused and nothing is stored', async () => {
  await assert.rejects(applyReminderSettings({ notificationsEnabled: true, interval: 5, mode: 'popup' }), /invalid-settings/);
  await assert.rejects(applyReminderSettings({ notificationsEnabled: true, interval: 60, mode: 'banner' }), /invalid-settings/);
  assert.equal(state.storage.has('dhikrSettings'), false);
  assert.equal(state.alarms.size, 0);
});

test('a reminder window opens on the alarm and closes on the dismiss alarm', async () => {
  await applyReminderSettings({ notificationsEnabled: true, interval: 60, mode: 'popup' });
  await handleReminderAlarm({ name: 'dhikr-reminder' });
  assert.equal(state.windows.size, 1);
  assert.equal(state.lastWindow.focused, false, 'the window must not take the keyboard');
  assert.ok(state.alarms.has('dhikr-dismiss'));
  await handleReminderAlarm({ name: 'dhikr-dismiss' });
  assert.equal(state.windows.size, 0);
  assert.equal(state.storage.has('shownReminder'), false);
});

test('a notification replaces the previous one and turning reminders off clears it', async () => {
  await applyReminderSettings({ notificationsEnabled: true, interval: 60, mode: 'notification' });
  await handleReminderAlarm({ name: 'dhikr-reminder' });
  await handleReminderAlarm({ name: 'dhikr-reminder' });
  assert.deepEqual([...state.notifications], ['dhikr-reminder']);
  await applyReminderSettings({ notificationsEnabled: false, interval: 60, mode: 'notification' });
  assert.equal(state.notifications.size, 0);
  assert.equal(state.alarms.has('dhikr-reminder'), false);
});

test('a notification has the lines of the page in their order, and the source at its foot', async (t) => {
  const show = async (index, uiLanguage) => {
    t.mock.method(Math, 'random', () => (index + 0.5) / dhikrCollection.length);
    state.storage.set('uiLanguage', uiLanguage);
    await handleReminderAlarm({ name: 'dhikr-reminder' });
    return state.lastNotification;
  };
  await applyReminderSettings({ notificationsEnabled: true, interval: 60, mode: 'notification' });
  for (const [index, dhikr] of dhikrCollection.entries()) {
    for (const lang of ['en', 'fr', 'ar']) {
      const { title, message, contextMessage } = await show(index, lang);
      const line = virtueFor(dhikr, lang);
      const expected = [
        dhikr.virtue ? null : line?.text,
        dhikr.arabic,
        lang === 'ar' ? null : meaningFor(dhikr, lang).text,
        dhikr.virtue ? (line.quoted ? quote(line.text, line.lang) : line.text) : null
      ].filter(Boolean);
      // The mark in front keeps English and French lines from left to right.
      assert.equal(message, (lang === 'ar' ? '' : '\u200e') + expected.join('\n'));
      assert.ok(contextMessage.startsWith(sourceLabel(dhikr.source, lang)));
      assert.ok(contextMessage.endsWith(gradeLabel(dhikr.source, lang)));
      assert.equal(title, I18N[lang].reminderTitle);
    }
  }
});

test('Firefox shows no small line in a notification, so there the source ends the message', async () => {
  chrome.runtime.getBrowserInfo = () => {};
  const firefox = await import('../shared/reminders.js?firefox');
  delete chrome.runtime.getBrowserInfo;
  await firefox.applyReminderSettings({ notificationsEnabled: true, interval: 60, mode: 'notification' });
  await firefox.handleReminderAlarm({ name: 'dhikr-reminder' });
  assert.equal('contextMessage' in state.lastNotification, false);
  const source = state.lastNotification.message.split('\n').at(-1);
  assert.ok(dhikrCollection.some((d) => source.startsWith(sourceLabel(d.source, 'en'))), source);
});

test('restoreReminders brings back a missing schedule and shows nothing', async () => {
  state.storage.set('dhikrSettings', { notificationsEnabled: true, interval: 900, mode: 'notification' });
  await restoreReminders();
  assert.deepEqual(state.alarms.get('dhikr-reminder'), { delayInMinutes: 15, periodInMinutes: 15 });
  assert.equal(state.notifications.size, 0);
  assert.equal(state.windows.size, 0);
});
