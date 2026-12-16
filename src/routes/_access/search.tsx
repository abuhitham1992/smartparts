import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { Camera, Search, ImagePlus, Package, Pencil, Eye, X, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PageHeader, StatusBadge } from "@/components/page";
import { PartFormDialog } from "@/components/part-form-dialog";
import { CameraSearch } from "@/components/camera-search";
import { useI18n } from "@/lib/i18n";
import { useAccess } from "@/lib/access";
import { useInventory } from "@/lib/inventory-state";
import { sapNumber, stockStatus, criticalityOf, type Part } from "@/lib/mock-data";
import { standardSearch, catalogMatches, type ImageMatch } from "@/lib/search-parts";
import { prepareSearchImage } from "@/lib/search-photo";
import { searchImage } from "@/lib/image-search.functions";

export const Route = createFileRoute("/_access/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search["q"] === "string" ? search["q"] : "",
    mode: search["mode"] === "camera" ? "camera" : search["mode"] === "image" || search["mode"] === "smart" ? "image" : "basic",
  }),
  head: () => ({ meta: [
    { title: "Search & Photo Matching — Smart Spare Parts" },
    { name: "description", content: "Search spare parts by name, Arabic description, part or SAP number, photo, or camera capture." },
    { property: "og:title", content: "Search & Photo Matching — Smart Spare Parts" },
    { property: "og:description", content: "Find inventory parts using instant search, photo comparison, and camera scans." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: SearchPage,
});

function SearchPage() {
  const { parts, setParts } = useInventory();
  const { canManage } = useAccess();
  const { t, lang, dir, dataLabel } = useI18n();
  const { q, mode } = Route.useSearch();
  const navigate = Route.useNavigate();
  const upload = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string>();
  const [error, setError] = useState<"imageError" | "analysisError">();
  const [analyzed, setAnalyzed] = useState(false);
  const [matches, setMatches] = useState<ImageMatch[]>([]);
  const [observation, setObservation] = useState({ en: "", ar: "" });
  const [details, setDetails] = useState<string>();
  const [editing, setEditing] = useState<string>();
  const analyze = useServerFn(searchImage);
  let imageBudget = 4_000_000;
  const catalog = parts.slice(0, 100).map(p => {
    const image = p.image?.startsWith("data:image/") && p.image.length <= 2_000_000 && p.image.length <= imageBudget ? p.image : undefined;
    if (image) imageBudget -= image.length;
    return { id: p.id, code: p.code, sapNo: sapNumber(p), nameEn: p.nameEn, nameAr: p.nameAr, category: p.category, manufacturer: p.manufacturer, ...(image ? { image } : {}) };
  });
  const omittedPhotos = parts.slice(0,100).filter(p => p.image).length > catalog.filter(p=>p.image).length;
  const mutation = useMutation({
    mutationFn: () => { if (!photo) throw new Error("No photo"); return analyze({ data: { image: photo, catalog } }); },
    onMutate: () => { setError(undefined); setAnalyzed(false); setMatches([]); setObservation({ en: "", ar: "" }); },
    onSuccess: result => { if (result.error) { setError("analysisError"); return; } setMatches(catalogMatches(result.matches, parts)); setObservation({ en: result.observationEn, ar: result.observationAr }); setAnalyzed(true); },
    onError: () => setError("analysisError"),
    retry: false,
  });
  const setPhotoInput = (image: string) => { setPhoto(image); setError(undefined); setMatches([]); setObservation({en:"",ar:""}); setAnalyzed(false); };
  const removePhoto = () => { setPhoto(undefined); setError(undefined); setMatches([]); setAnalyzed(false); setObservation({en:"",ar:""}); };
  const rows: { part: Part; match?: ImageMatch }[] = mode === "basic" ? standardSearch(q, parts).map(part=>({ part })) : matches.flatMap(match => { const part = parts.find(p => p.id === match.id); return part ? [{ part, match }] : []; });
  const detail = parts.find(p=>p.id === details);
  const editPart = parts.find(p=>p.id === editing);
  return <div className="min-w-0 max-w-6xl">
    <PageHeader title="navSearch" />
    <Tabs dir={dir} value={mode} onValueChange={mode => { if (!mutation.isPending) void navigate({ search: prev=>({...prev,mode}), replace: true }); }} className="mb-5">
      <TabsList className="grid h-auto w-full grid-cols-3 gap-1 text-muted-foreground md:w-fit">
        <TabsTrigger value="basic" disabled={mutation.isPending} className="text-foreground h-auto min-h-14 whitespace-normal px-2 py-2 text-xs sm:min-h-10 sm:px-4 sm:text-sm"><Search className="size-4 shrink-0" /><span>{t("standardSearch")}</span></TabsTrigger>
        <TabsTrigger value="image" disabled={mutation.isPending} className="text-foreground h-auto min-h-14 whitespace-normal px-2 py-2 text-xs sm:min-h-10 sm:px-4 sm:text-sm"><ImagePlus className="size-4 shrink-0" /><span>{t("imageSearch")}</span></TabsTrigger>
        <TabsTrigger value="camera" disabled={mutation.isPending} className="text-foreground h-auto min-h-14 whitespace-normal px-2 py-2 text-xs sm:min-h-10 sm:px-4 sm:text-sm"><Camera className="size-4 shrink-0" /><span>{t("cameraScan")}</span></TabsTrigger>
      </TabsList>
    </Tabs>
    {mode === "basic" ? <div className="relative mb-5"><Search className="pointer-events-none absolute start-3 top-3.5 size-5 text-muted-foreground" /><Input className="h-12 ps-10 pe-10 text-foreground" aria-label={t("partsSearch")} placeholder={t("partsSearch")} value={q} onChange={e => void navigate({ search: prev=>({...prev,q:e.target.value}), replace: true })} />{q && <Button variant="ghost" size="icon" className="absolute end-1 top-1 text-foreground" aria-label={t("cancel")} onClick={()=>void navigate({search:prev=>({...prev,q:""}),replace:true})}><X className="size-4" /></Button>}</div> :
    <div className="mb-6 grid min-w-0 gap-5 border-b pb-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-3">
        {mode === "camera" && <CameraSearch disabled={mutation.isPending} onCapture={setPhotoInput} />}
        {mode === "image" && <div className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-md border border-dashed bg-muted/30 p-6"><ImagePlus className="size-12 text-muted-foreground" /><Button disabled={mutation.isPending} variant="outline" onClick={()=>upload.current?.click()}><ImagePlus className="size-4" />{t(photo ? "replacePhoto" : "uploadPhoto")}</Button></div>}
        <input ref={upload} className="hidden" type="file" accept="image/*" aria-label={t("uploadPhoto")} onChange={async e=>{ const file = e.target.files?.[0]; e.target.value=""; if (!file) return; try { setPhotoInput(await prepareSearchImage(file)); } catch { setError("imageError"); } }} />
        <p className="text-sm text-muted-foreground">{t("photoPrivacy")}</p>
        {parts.length > 100 && <p className="text-sm text-warning-foreground">{t("catalogLimit")}</p>}
        {omittedPhotos && <p className="text-sm text-muted-foreground">{t("catalogImageLimit")}</p>}
      </div>
      <div className="min-w-0 space-y-3">
        <div className="relative flex aspect-[4/3] max-h-80 items-center justify-center overflow-hidden rounded-md border bg-muted/30">
          {photo ? <img src={photo} alt={t("partImage")} className="size-full object-contain" /> : <span className="text-sm text-muted-foreground">{t("photoEmpty")}</span>}
          {photo && <Button disabled={mutation.isPending} variant="secondary" size="icon" className="absolute end-2 top-2" aria-label={t("removePhoto")} title={t("removePhoto")} onClick={removePhoto}><X className="size-4" /></Button>}
        </div>
        <Button className="w-full" disabled={!photo || !parts.length || mutation.isPending} onClick={()=>mutation.mutate()}>{mutation.isPending ? <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" /> : <Search className="size-4" />}{t(mutation.isPending ? "analyzingPhoto" : "analyzePhoto")}</Button>
        {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
      </div>
    </div>}
    {mode !== "basic" && observation[lang] && <div className="mb-5 border-s-2 border-primary ps-3"><h2 className="text-sm font-semibold">{t("observation")}</h2><p className="mt-1 text-sm text-muted-foreground">{observation[lang]}</p></div>}
    <div aria-live="polite" className="mb-3 flex items-center justify-between gap-2"><h2 className="font-semibold">{t("searchCatalog")}</h2><span className="text-sm text-muted-foreground">{rows.length} {t("results")}</span></div>
    {mode !== "basic" && analyzed && <p className="mb-4 text-xs text-muted-foreground">{t("similarityNote")}</p>}
    {!rows.length && (mode === "basic" || analyzed) && <p className="py-8 text-center text-muted-foreground">{t(mode === "basic" ? "noResults" : "noPhotoMatches")}</p>}
    <div className="grid min-w-0 gap-3 lg:grid-cols-2">
      {rows.map(row => { const p = row.part; const match = row.match;
        return <Card key={p.id} className="min-w-0 rounded-lg"><CardContent className="p-4">
          <div className="flex min-w-0 gap-3"><div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-md border bg-muted/40">{p.image ? <img src={p.image} alt={lang === "ar" ? p.nameAr : p.nameEn} className="size-full object-contain" /> : <Package className="size-8 text-muted-foreground" />}</div>
            <div className="min-w-0 flex-1"><h3 className="break-words font-semibold">{lang === "ar" ? p.nameAr : p.nameEn}</h3><p className="mt-1 break-all font-mono text-xs text-muted-foreground" dir="ltr">{p.code}</p><p className="mt-1 text-xs text-muted-foreground">{t("sapNumber")}: <bdi className="font-mono">{sapNumber(p)}</bdi></p><div className="mt-2"><StatusBadge value={stockStatus(p)} /></div></div>
          </div>
          {match && <div className="mt-4 space-y-2 border-t pt-3"><div className="flex justify-between gap-2 text-xs"><span>{t(match.basis)}</span><span className="font-mono font-semibold text-primary">{match.similarity}%</span></div><progress max={100} value={match.similarity} aria-label={t("similarity")} className="h-1.5 w-full accent-primary" /><p className="text-sm text-muted-foreground">{lang === "ar" ? match.reasonAr : match.reasonEn}</p></div>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3"><span className="text-xs text-muted-foreground">{t("quantity")}: {p.qty} · <bdi>{p.location}</bdi></span><div className="flex gap-1"><Button variant="ghost" size="icon" className="text-foreground" title={t("itemDetails")} aria-label={`${t("itemDetails")}: ${p.nameEn}`} onClick={()=>setDetails(p.id)}><Eye className="size-4" /></Button>{canManage && <Button variant="ghost" size="icon" className="text-foreground" title={t("editPart")} aria-label={`${t("editPart")}: ${p.nameEn}`} onClick={()=>setEditing(p.id)}><Pencil className="size-4" /></Button>}</div></div>
        </CardContent></Card>;
      })}
    </div>
    <Dialog open={!!detail} onOpenChange={o=>{ if(!o) setDetails(undefined); }}><DialogContent dir={dir} className="max-h-[90dvh] overflow-y-auto"><DialogHeader className="text-start"><DialogTitle>{t("itemDetails")}</DialogTitle><DialogDescription>{detail?.nameEn}</DialogDescription></DialogHeader>{detail && <>
      {detail.image && <img src={detail.image} alt={detail.nameEn} className="h-40 w-full object-contain" />}
      <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">{[
        [t("partNameEn"),detail.nameEn], [t("descAr"),detail.nameAr], [t("sapNumber"),sapNumber(detail)], [t("partNo"),detail.code], [t("quantity"),String(detail.qty)], [t("minQty"),String(detail.minQty)], [t("criticality"),t(criticalityOf(detail))], [t("priceUsd"),detail.unitPriceUsd == null ? "—" : `$${detail.unitPriceUsd.toFixed(2)}`], [t("storageLocation"),detail.location], [t("category"),dataLabel(detail.category)], [t("manufacturer"),detail.manufacturer],
      ].map(([label,value])=><div key={label} className="contents"><dt className="text-muted-foreground">{label}</dt><dd className="break-words font-medium"><bdi>{value}</bdi></dd></div>)}</dl>
      {canManage && <Button onClick={()=>{setEditing(detail.id);setDetails(undefined);}}><Pencil className="size-4" />{t("editPart")}</Button>}
    </>}</DialogContent></Dialog>
    <PartFormDialog open={!!editPart} onOpenChange={o=>{if(!o) setEditing(undefined);}} part={editPart} onSave={changes=>{if(editPart) setParts(prev=>prev.map(p=>p.id===editPart.id?{...p,...changes}:p));}} />
  </div>;
}
