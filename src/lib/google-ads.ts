/**
 * Google Ads conversion measurement. Loads only after explicit advertising consent,
 * separate from Analytics consent. Psychology services are a sensitive health
 * category, so ad personalization stays denied and no user data is ever sent.
 */
export const ADS_ID = "AW-18627531433";
export const CONSULTATION_SEND_TO = "AW-18627531433/KW3lCInU48kdEKmlprJF";
export const ADS_CHOICE_KEY = "tm-ads-choice-v1";

type Choice = { accepted: boolean; recordedAt: string; noticeVersion: 1 };

export function adsAllowed(choice: unknown, globalPrivacyControl: boolean): boolean {
  if (globalPrivacyControl || !choice || typeof choice !== "object") return false;
  const value = choice as Partial<Choice>;
  return value.accepted === true && value.noticeVersion === 1 &&
    typeof value.recordedAt === "string" && Number.isFinite(Date.parse(value.recordedAt));
}

export function readAdsChoice(): Choice | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(ADS_CHOICE_KEY) || "null");
    if (raw && typeof raw === "object" && typeof (raw as Choice).accepted === "boolean" &&
      (raw as Choice).noticeVersion === 1 && Number.isFinite(Date.parse((raw as Choice).recordedAt))) {
      return raw as Choice;
    }
  } catch { /* Storage unavailable: remain denied. */ }
  return null;
}

function gpc(): boolean {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export function permitsAds(): boolean {
  return adsAllowed(readAdsChoice(), gpc());
}

function disableAds() {
  (window as unknown as Record<string, unknown>)[`ga-disable-${ADS_ID}`] = true;
  window.gtag?.("consent", "update", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  document.querySelector("script[data-tm-ads]")?.remove();
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim();
    if (!name || !/^(_gcl_|_gac_)/.test(name)) continue;
    const domains = ["", ...location.hostname.split(".").map((_, i, parts) => parts.slice(i).join("."))];
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/;${domain ? ` domain=${domain};` : ""} SameSite=Lax`;
    }
  }
}

export function syncAdsChoice() {
  if (!permitsAds()) { disableAds(); return; }
  (window as unknown as Record<string, unknown>)[`ga-disable-${ADS_ID}`] = false;
  window.gtag?.("consent", "update", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "denied" });
  if (document.querySelector("script[data-tm-ads]")) return;
  window.gtag?.("set", "developer_id.dZjgwMW", true);
  window.gtag?.("js", new Date());
  window.gtag?.("config", ADS_ID, { allow_ad_personalization_signals: false, send_page_view: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`;
  script.dataset["tmAds"] = "true";
  document.head.appendChild(script);
}

export function saveAdsChoice(accepted: boolean) {
  try {
    localStorage.setItem(ADS_CHOICE_KEY, JSON.stringify({ accepted: accepted && !gpc(), recordedAt: new Date().toISOString(), noticeVersion: 1 }));
  } catch { /* If consent cannot be recorded, do not start tracking. */ }
  syncAdsChoice();
}

/** Call only after the consultation request was saved by the server. Carries no form data. */
export function trackConsultationConversion() {
  if (!permitsAds()) return;
  window.gtag?.("event", "conversion", { send_to: CONSULTATION_SEND_TO });
}
