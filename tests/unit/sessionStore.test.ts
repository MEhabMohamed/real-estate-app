import { jest } from '@jest/globals';
import { sessionStore, DEFAULT_INQUIRIES } from '../../src/services/sessionStore';

function createMemoryStorage(): Storage {
  let store: Record<string, string> = {};
  return {
    get length() {
      return Object.keys(store).length;
    },
    clear() {
      store = {};
    },
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    key(index: number) {
      return Object.keys(store)[index] ?? null;
    },
    removeItem(key: string) {
      delete store[key];
    },
    setItem(key: string, value: string) {
      store[key] = String(value);
    },
  };
}

describe('sessionStore', () => {
  let dispatchedEvents: Event[];

  beforeEach(() => {
    const storage = createMemoryStorage();
    dispatchedEvents = [];

    Object.defineProperty(globalThis, 'sessionStorage', {
      value: storage,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'localStorage', {
      value: storage,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'window', {
      value: {
        location: { origin: 'http://localhost:5173' },
        dispatchEvent: jest.fn((ev: Event) => {
          dispatchedEvents.push(ev);
          return true;
        }),
      },
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('passcode authentication & rotation', () => {
    it('authenticates with the default passcode and rejects legacy backdoor', () => {
      expect(sessionStore.isAdminAuthenticated()).toBe(false);
      expect(sessionStore.authenticateAdmin('admin123')).toBe(false);
      expect(sessionStore.isAdminAuthenticated()).toBe(false);

      expect(sessionStore.authenticateAdmin('Admin@456')).toBe(true);
      expect(sessionStore.isAdminAuthenticated()).toBe(true);
    });

    it('changes passcode and revokes both old passcode and admin123 backdoor', () => {
      const badCurrent = sessionStore.changeAdminPasscode('wrong', 'NewPass99');
      expect(badCurrent.success).toBe(false);

      const tooShort = sessionStore.changeAdminPasscode('Admin@456', '123');
      expect(tooShort.success).toBe(false);

      const ok = sessionStore.changeAdminPasscode('Admin@456', 'Secure#2026');
      expect(ok.success).toBe(true);

      sessionStore.setAdminAuthenticated(false);
      expect(sessionStore.authenticateAdmin('Admin@456')).toBe(false);
      expect(sessionStore.authenticateAdmin('admin123')).toBe(false);
      expect(sessionStore.authenticateAdmin('Secure#2026')).toBe(true);
    });
  });

  describe('inquiry CRUD', () => {
    it('initializes with default inquiries and supports create, toggleRead, and delete', () => {
      const initial = sessionStore.getInquiries();
      expect(initial.length).toBe(DEFAULT_INQUIRIES.length);

      const created = sessionStore.saveInquiry({
        propertyId: 'unit-2',
        propertyTitle: 'Aura Heights Penthouse',
        propertyPrice: 2950000,
        customerName: 'Jane Doe',
        customerEmail: 'jane@example.com',
        customerPhone: '+15550001111',
        customerMessage: 'Requesting floor plan.',
      });

      expect(created.customerName).toBe('Jane Doe');
      expect(created.isRead).toBe(false);

      const afterCreate = sessionStore.getInquiries();
      expect(afterCreate.length).toBe(DEFAULT_INQUIRIES.length + 1);
      expect(afterCreate[0].id).toBe(created.id);

      const afterToggle = sessionStore.toggleInquiryRead(created.id);
      const toggled = afterToggle.find((i) => i.id === created.id);
      expect(toggled?.isRead).toBe(true);

      const afterDelete = sessionStore.deleteInquiry(created.id);
      expect(afterDelete.find((i) => i.id === created.id)).toBeUndefined();
      expect(afterDelete.length).toBe(DEFAULT_INQUIRIES.length);
      expect(dispatchedEvents.length).toBeGreaterThan(0);
    });
  });

  describe('reset token generation and verification', () => {
    it('generates a valid reset token, verifies it, and resets the passcode once', () => {
      const res = sessionStore.requestPasscodeReset('email', 'https://aura.example.com');
      expect(res.success).toBe(true);
      expect(res.resetUrl).toContain('https://aura.example.com/admin?resetToken=');

      const token = new URL(res.resetUrl!).searchParams.get('resetToken')!;
      expect(token).toBeTruthy();

      expect(sessionStore.verifyResetToken(token)).toEqual({ valid: true });
      expect(sessionStore.verifyResetToken('invalid-token').valid).toBe(false);
      expect(sessionStore.verifyResetToken('').valid).toBe(false);

      const resetRes = sessionStore.resetAdminPasscode(token, 'ResetPass#99');
      expect(resetRes.success).toBe(true);
      expect(sessionStore.authenticateAdmin('ResetPass#99')).toBe(true);

      // Token should be consumed after reset
      expect(sessionStore.verifyResetToken(token).valid).toBe(false);
    });

    it('rejects expired reset tokens', () => {
      const res = sessionStore.requestPasscodeReset('email', 'http://localhost:5173');
      const token = new URL(res.resetUrl!).searchParams.get('resetToken')!;

      // Force expiry in the past
      sessionStorage.setItem('aura_reset_token_expiry', String(Date.now() - 1000));

      const verify = sessionStore.verifyResetToken(token);
      expect(verify.valid).toBe(false);
      expect(verify.error).toMatch(/expired/i);
    });
  });
});
