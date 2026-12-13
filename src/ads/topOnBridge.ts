interface TopOnPluginInterface {
  isReady(): Promise<{
    initialized: boolean;
    rewardedReady: boolean;
    interstitialReady: boolean;
    lastRewardError?: string;
    lastInterstitialError?: string;
  }>;
  showRewardedAd(): Promise<{ rewarded: boolean }>;
  showInterstitialAd(): Promise<{ shown: boolean }>;
}

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    getPlatform?: () => string;
    Plugins?: {
      TopOnAds?: TopOnPluginInterface;
    };
  };
}

let lastInterstitialShownAt = 0;
const INTERSTITIAL_COOLDOWN_MS = 12000;

function getTopOnPlugin(): TopOnPluginInterface | null {
  if (typeof window === 'undefined') return null;
  const cap = (window as CapacitorWindow).Capacitor;
  if (!cap?.Plugins?.TopOnAds) return null;
  return cap.Plugins.TopOnAds;
}

export function isNativeAndroidAdsAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as CapacitorWindow).Capacitor;
  const isAndroid = cap?.getPlatform?.() === 'android' || cap?.isNativePlatform?.() === true;
  return Boolean(isAndroid && cap?.Plugins?.TopOnAds);
}

export async function showRewardedBonusAd(): Promise<{
  rewarded: boolean;
  error?: string;
}> {
  const plugin = getTopOnPlugin();
  if (!plugin) {
    return {
      rewarded: false,
      error: 'Iklan video hanya tersedia di aplikasi Android.',
    };
  }
  try {
    const res = await plugin.showRewardedAd();
    return { rewarded: Boolean(res?.rewarded) };
  } catch (err) {
    return {
      rewarded: false,
      error: err instanceof Error ? err.message : 'Iklan belum siap, coba lagi sebentar.',
    };
  }
}

export async function showInterstitialAd(): Promise<boolean> {
  const plugin = getTopOnPlugin();
  if (!plugin) return false;

  const now = Date.now();
  if (now - lastInterstitialShownAt < INTERSTITIAL_COOLDOWN_MS) {
    return false;
  }

  try {
    const res = await plugin.showInterstitialAd();
    if (res?.shown) {
      lastInterstitialShownAt = Date.now();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
