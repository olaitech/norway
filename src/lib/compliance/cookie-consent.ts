export const COOKIE_CONSENT_STORAGE_KEY = "trips-norway-cookie-consent-v1";
export const COOKIE_CONSENT_CHANGE_EVENT = "trips-norway-cookie-consent-change";
const SESSION_CONSENT_STORAGE_KEY = "trips-norway-cookie-consent-session";

export type CookieConsentPreferences = {
  version: 2;
  analytics: boolean;
  newsletter: boolean;
  marketing: boolean;
};

export type CookieConsentChangeDetail = {
  preferences: CookieConsentPreferences | null;
};

function isCookieConsentPreferences(
  value: unknown,
): value is CookieConsentPreferences {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    candidate.version === 2 &&
    typeof candidate.analytics === "boolean" &&
    typeof candidate.newsletter === "boolean" &&
    typeof candidate.marketing === "boolean"
  );
}

export function readCookieConsentPreferences() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    // Keep a failed persistent write (for example, full storage) effective
    // across the controlled reload used to stop optional scripts.
    let sessionValue: string | null = null;
    try {
      sessionValue = window.sessionStorage.getItem(SESSION_CONSENT_STORAGE_KEY);
    } catch {
      // Persistent storage may still be available.
    }
    const rawValue = sessionValue ?? window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);

    if (!rawValue) {
      return null;
    }

    const parsedValue: unknown = JSON.parse(rawValue);

    // Legacy analytics permission never grants permission to other services.
    if (
      parsedValue && typeof parsedValue === "object" &&
      "version" in parsedValue && parsedValue.version === 1 &&
      "analytics" in parsedValue && typeof parsedValue.analytics === "boolean"
    ) {
      return {
        version: 2,
        analytics: parsedValue.analytics,
        newsletter: false,
        marketing: false,
      } satisfies CookieConsentPreferences;
    }

    return isCookieConsentPreferences(parsedValue) ? parsedValue : null;
  } catch {
    return null;
  }
}

export function writeCookieConsentPreferences(
  preferences: CookieConsentPreferences,
) {
  if (typeof window === "undefined") {
    return;
  }

  persistConsent(JSON.stringify(preferences));

  window.dispatchEvent(
    new CustomEvent<CookieConsentChangeDetail>(COOKIE_CONSENT_CHANGE_EVENT, {
      detail: { preferences },
    }),
  );
}

function persistConsent(value: string | null) {
  try {
    if (value === null) {
      window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
    } else {
    window.localStorage.setItem(
      COOKIE_CONSENT_STORAGE_KEY,
      value,
    );
    }
    window.sessionStorage.removeItem(SESSION_CONSENT_STORAGE_KEY);
  } catch {
    try {
      window.sessionStorage.setItem(SESSION_CONSENT_STORAGE_KEY, value ?? "null");
    } catch {
      // With storage entirely blocked, reads fail closed and choices are session-only.
    }
  }
}

export function clearCookieConsentPreferences() {
  if (typeof window === "undefined") {
    return;
  }

  persistConsent(null);

  window.dispatchEvent(
    new CustomEvent<CookieConsentChangeDetail>(COOKIE_CONSENT_CHANGE_EVENT, {
      detail: { preferences: null },
    }),
  );
}
