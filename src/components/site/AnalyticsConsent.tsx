import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ANALYTICS_CHOICE_KEY, contactClickEvent, readAnalyticsChoice, saveAnalyticsChoice, syncAnalyticsChoice, trackContactClick } from "@/lib/google-analytics";
import { ADS_CHOICE_KEY, readAdsChoice, saveAdsChoice, syncAdsChoice } from "@/lib/google-ads";

function needsAnswer() {
  return readAnalyticsChoice() === null || readAdsChoice() === null;
}

function hasGpc() {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export function AnalyticsConsent() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);
  const [gpc, setGpc] = useState(false);

  useEffect(() => {
    setGpc(hasGpc());
    setOpen(needsAnswer());
    syncAnalyticsChoice();
    syncAdsChoice();
    const onStorage = (e: StorageEvent) => {
      if (e.key !== ANALYTICS_CHOICE_KEY && e.key !== ADS_CHOICE_KEY && e.key !== null) return;
      syncAnalyticsChoice();
      syncAdsChoice();
      setOpen(needsAnswer());
    };
    const onClick = (e: MouseEvent) => {
      const anchor = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!anchor) return;
      const event = contactClickEvent(anchor.getAttribute("href") || "", anchor.textContent?.includes("Buka di Maps"));
      if (event) trackContactClick(event);
    };
    window.addEventListener("storage", onStorage);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  function openPanel() {
    setAnalytics(readAnalyticsChoice()?.accepted === true);
    setAds(readAdsChoice()?.accepted === true);
    setSettings(false);
    setOpen(true);
  }
  function save(analyticsOk: boolean, adsOk: boolean) {
    saveAnalyticsChoice(analyticsOk);
    saveAdsChoice(adsOk);
    setSettings(false);
    setOpen(false);
  }

  return <>
    <Button variant="outline" size="icon" className="fixed bottom-5 left-5 z-50" aria-label="Pengaturan privasi" title="Pengaturan privasi" onClick={openPanel}><ShieldCheck className="h-5 w-5" /></Button>
    {open && <aside role="dialog" aria-modal="false" aria-labelledby="analytics-consent-title" className="fixed bottom-20 left-4 right-4 z-50 max-w-lg rounded-lg border border-border bg-card p-5 text-card-foreground shadow-lg sm:right-auto">
      <h2 id="analytics-consent-title" className="text-lg font-semibold">Privasi Analytics & Iklan</h2>
      <p className="mt-2 text-sm leading-relaxed">Dengan persetujuan Anda, kami memakai cookie untuk mengukur kunjungan serta klik WhatsApp, telepon, dan peta (Analytics), dan untuk mengukur apakah iklan kami menghasilkan permintaan jadwal konsultasi (Iklan). Nama, email, nomor WhatsApp, organisasi, dan isi formulir tidak dikirim. Tidak digunakan untuk personalisasi iklan. Anda dapat mengubah pilihan kapan saja.</p>
      <Link to="/kebijakan-privasi" className="mt-2 inline-block text-sm text-primary underline">Kebijakan Privasi</Link>
      {settings ? <div className="mt-4 space-y-3">
        {gpc && <p className="text-sm text-muted-foreground">Sinyal privasi browser Anda (Global Privacy Control) aktif, jadi Analytics dan Iklan tetap nonaktif.</p>}
        <p className="text-sm"><span className="font-medium">Diperlukan</span> — selalu aktif agar situs berfungsi.</p>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4" checked={analytics && !gpc} disabled={gpc} onChange={(e) => setAnalytics(e.target.checked)} />
          <span><span className="font-medium">Analytics</span>, disediakan oleh Google — mengukur kunjungan dan klik kontak.</span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4" checked={ads && !gpc} disabled={gpc} onChange={(e) => setAds(e.target.checked)} />
          <span><span className="font-medium">Iklan</span>, disediakan oleh Google Ads — mengukur permintaan jadwal dari iklan.</span>
        </label>
        <Button onClick={() => save(analytics, ads)}>Simpan pilihan</Button>
      </div> : <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => save(false, false)}>Tolak semua</Button>
        <Button variant="outline" onClick={() => save(true, true)}>Izinkan semua</Button>
        <Button variant="ghost" onClick={() => { setAnalytics(readAnalyticsChoice()?.accepted === true); setAds(readAdsChoice()?.accepted === true); setSettings(true); }}>Atur pilihan</Button>
      </div>}
    </aside>}
  </>;
}
