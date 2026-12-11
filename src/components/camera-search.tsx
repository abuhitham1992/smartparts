import { useEffect, useRef, useState } from "react";
import { Camera, ScanLine, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function CameraSearch({ onCapture, disabled }: { onCapture: (image: string) => void; disabled: boolean }) {
  const { t } = useI18n();
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const alive = useRef(true);
  const file = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState(false);
  const stop = () => { stream.current?.getTracks().forEach(track => track.stop()); stream.current = null; setActive(false); };
  useEffect(() => { alive.current = true; return () => { alive.current = false; stream.current?.getTracks().forEach(track => track.stop()); }; }, []);
  useEffect(() => { if (active && video.current && stream.current) { video.current.srcObject = stream.current; void video.current.play().catch(() => { setError(true); stop(); }); } }, [active]);
  async function open() {
    setOpening(true); setError(false);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera unavailable");
      const next = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      if (!alive.current) { next.getTracks().forEach(track => track.stop()); return; }
      stream.current = next; setActive(true);
    } catch { if (alive.current) setError(true); }
    finally { if (alive.current) setOpening(false); }
  }
  function capture() {
    const v = video.current;
    if (!v?.videoWidth) return;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1200 / Math.max(v.videoWidth, v.videoHeight));
    canvas.width = Math.round(v.videoWidth*scale); canvas.height = Math.round(v.videoHeight*scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL("image/jpeg", .85);
    stop(); onCapture(image);
  }
  return <div className="space-y-3">
    {active ? <>
      <div className="relative overflow-hidden rounded-md border bg-muted"><video ref={video} autoPlay playsInline muted className="aspect-[4/3] w-full object-contain" /><div className="pointer-events-none absolute inset-[15%] rounded-md border-2 border-primary" /></div>
      <div className="flex justify-center gap-2"><Button onClick={capture} disabled={disabled}><ScanLine className="size-4" />{t("capturePhoto")}</Button><Button variant="outline" onClick={stop}><X className="size-4" />{t("cancel")}</Button></div>
    </> : <div className="flex min-h-40 flex-col items-center justify-center gap-4 border border-dashed rounded-md bg-muted/30 p-5"><Camera className="size-10 text-muted-foreground" /><Button onClick={open} disabled={disabled || opening}><Camera className="size-4" />{t(opening ? "openingCamera" : "openCamera")}</Button></div>}
    {error && <p role="alert" className="text-sm text-destructive">{t("cameraError")}</p>}
    <input ref={file} className="hidden" type="file" accept="image/*" capture="environment" aria-label={t("deviceCamera")} onChange={async e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { const { prepareSearchImage } = await import("@/lib/search-photo"); try { onCapture(await prepareSearchImage(f)); } catch { setError(true); } } }} />
    <Button variant="outline" className="w-full" disabled={disabled} onClick={() => file.current?.click()}><Camera className="size-4" />{t("deviceCamera")}</Button>
  </div>;
}
