// Side drawer for checking and editing one job. Structure follows the Shadcn UI Kit
// "tables19" edit drawer: Drawer (right) + FieldGroup + DrawerFooter.
import * as React from "react"
import { Building2, CircleCheck, Copy, ExternalLink, Link2, MapPin, Star, Trash2, Undo2 } from "lucide-react"
import { toast } from "sonner"

import { type Job, EMPLOYMENT_TYPES, safeUrl, LABELS, WORK_MODES, detectLanguages, formatLanguages, missing, parseLanguages } from "@/lib/jobs"
import { type Key, useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupTextarea } from "@/components/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type Form = Omit<Job, "id" | "jobKey" | "capturedAt" | "updatedAt" | "method" | "status" | "languages"> & { languagesText: string }

function SelectField<T extends string>({ id, label, value, options, onChange }: { id: string; label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  const { lang } = useI18n()
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={(v) => onChange(v as T)}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>{LABELS[lang][o as keyof (typeof LABELS)["en"]]}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

export function JobDrawer({
  job,
  open,
  onOpenChange,
  onSave,
  onRemove,
  onOpenOther,
}: {
  job: Job | null
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Saves; returns the job that already has this link if saving was refused because of it. */
  onSave: (job: Job) => Job | null
  onRemove: (id: string) => void
  onOpenOther: (id: string) => void
}) {
  const { t, lang } = useI18n()
  const [form, setForm] = React.useState<Form | null>(null)
  const [submitted, setSubmitted] = React.useState(false)
  const [hover, setHover] = React.useState(0)
  // The version of the job the draft started from, to notice changes made elsewhere (another tab).
  const [base, setBase] = React.useState<Job | null>(null)
  const [askDiscard, setAskDiscard] = React.useState(false)
  const [dupOf, setDupOf] = React.useState<Job | null>(null)

  const formOf = React.useCallback((j: Job): Form => {
    const { id: _i, jobKey: _k, capturedAt: _c, updatedAt: _u, method: _m, status: _s, languages, ...rest } = j
    void _i; void _k; void _c; void _u; void _m; void _s
    return { ...rest, languagesText: formatLanguages(languages, lang) }
  }, [lang])

  const load = React.useCallback((j: Job) => {
    setForm(formOf(j))
    setBase(j)
    setSubmitted(false)
    setAskDiscard(false)
    setDupOf(null)
  }, [formOf])

  const dirty = !!(form && base) && JSON.stringify(form) !== JSON.stringify(formOf(base))
  // A new job opened: start a fresh draft. The same job changed elsewhere: refresh only if nothing was typed yet.
  React.useEffect(() => {
    if (!job) return
    if (!base || base.id !== job.id) load(job)
    else if (job.updatedAt !== base.updatedAt && !dirty) load(job)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job])
  const changedElsewhere = !!job && !!base && base.id === job.id && job.updatedAt !== base.updatedAt && dirty

  /** Closing with unsaved edits (Esc, clicking outside, Cancel) asks first instead of throwing them away. */
  const requestClose = () => {
    if (dirty) setAskDiscard(true)
    else onOpenChange(false)
  }

  if (!job || !form) return null
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm({ ...form, [k]: v })
  const titleError = submitted && !form.title.trim() ? t("fTitleError") : null
  const { languagesText, ...fields } = form
  const gaps = missing({ ...job, ...fields })

  const save = (status: Job["status"]) => {
    setSubmitted(true)
    if (!form.title.trim()) return
    // Edited the description but not the languages? Read the languages again from the new text.
    const descChanged = form.description !== job.description
    const langsUntouched = languagesText === formatLanguages(job.languages, lang)
    const languages = descChanged && langsUntouched ? detectLanguages(form.description) : parseLanguages(languagesText)
    const blockedBy = onSave({ ...job, ...fields, languages, title: form.title.trim(), company: form.company.trim(), status, updatedAt: new Date().toISOString() })
    if (blockedBy) return void setDupOf(blockedBy)
    setBase(null)
    onOpenChange(false)
  }

  const copyDescription = () => {
    navigator.clipboard?.writeText(form.description).then(
      () => toast.success(t("copied")),
      () => toast.error(t("copyFailed")),
    )
  }

  return (
    <Drawer direction="right" open={open} onOpenChange={(o) => (o ? onOpenChange(true) : requestClose())}>
      {/* Full width on phones, so the fields have room; a side panel from tablets up. */}
      <DrawerContent className="data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:w-3/4 data-[vaul-drawer-direction=right]:sm:max-w-2xl">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            save("saved")
          }}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <DrawerHeader>
            <DrawerTitle>{job.status === "inbox" ? t("drawerCheck") : t("drawerEdit")}</DrawerTitle>
            <DrawerDescription>
              {t("drawerMeta", { date: new Date(job.capturedAt).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", { year: "numeric", month: "short", day: "numeric" }) })}
            </DrawerDescription>
          </DrawerHeader>

          <FieldGroup className="min-h-0 flex-1 overflow-y-auto px-4 py-1">
            {changedElsewhere && (
              <Alert>
                <AlertTitle>{t("changedElsewhere")}</AlertTitle>
                <AlertDescription className="flex flex-col items-start gap-2">
                  {t("changedElsewhereBody")}
                  <Button type="button" size="sm" variant="outline" onClick={() => load(job)}>
                    {t("loadNewer")}
                  </Button>
                </AlertDescription>
              </Alert>
            )}
            {job.status === "inbox" && gaps.length > 0 && (
              <Alert>
                <AlertTitle>{t("drawerGaps")}</AlertTitle>
                <AlertDescription>{gaps.map((g) => t(g)).join(" · ")}</AlertDescription>
              </Alert>
            )}

            <Field data-invalid={!!titleError}>
              <FieldLabel htmlFor="job-title">{t("fTitle")}</FieldLabel>
              <Input id="job-title" value={form.title} aria-invalid={!!titleError} onChange={(e) => set("title", e.target.value)} />
              {titleError && <FieldError>{titleError}</FieldError>}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="job-company">{t("fCompany")}</FieldLabel>
                <InputGroup>
                  <InputGroupAddon><Building2 /></InputGroupAddon>
                  <InputGroupInput id="job-company" value={form.company} onChange={(e) => set("company", e.target.value)} />
                </InputGroup>
              </Field>
              <Field>
                <FieldLabel htmlFor="job-location">{t("fLocation")}</FieldLabel>
                <InputGroup>
                  <InputGroupAddon><MapPin /></InputGroupAddon>
                  <InputGroupInput id="job-location" value={form.location} onChange={(e) => set("location", e.target.value)} />
                </InputGroup>
              </Field>
            </div>

            <Field data-invalid={!!dupOf}>
              <FieldLabel htmlFor="job-url">{t("fUrl")}</FieldLabel>
              <InputGroup>
                <InputGroupAddon><Link2 /></InputGroupAddon>
                <InputGroupInput id="job-url" type="url" value={form.url} aria-invalid={!!dupOf} onChange={(e) => { setDupOf(null); set("url", e.target.value) }} />
                {safeUrl(form.url) && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton asChild size="icon-xs" aria-label={t("openOriginal")}>
                      <a href={safeUrl(form.url)} target="_blank" rel="noopener noreferrer"><ExternalLink /></a>
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
              {dupOf && (
                <FieldError>
                  {t("linkTaken", { title: dupOf.title || t("noTitle") })}{" "}
                  <button type="button" className="underline underline-offset-2" onClick={() => onOpenOther(dupOf.id)}>
                    {t("duplicateAction")}
                  </button>
                </FieldError>
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField id="job-type" label={t("fType")} value={form.employmentType} options={EMPLOYMENT_TYPES} onChange={(v) => set("employmentType", v)} />
              <SelectField id="job-mode" label={t("fMode")} value={form.workMode} options={WORK_MODES} onChange={(v) => set("workMode", v)} />
            </div>

            <Field>
              <FieldLabel htmlFor="job-langs">{t("fLangs")}</FieldLabel>
              <Input id="job-langs" value={form.languagesText} onChange={(e) => set("languagesText", e.target.value)} />
              <FieldDescription>{t("fLangsHint")}</FieldDescription>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="job-level">{t("fLevel")}</FieldLabel>
                <Input id="job-level" placeholder={t("fLevelPh")} value={form.level} onChange={(e) => set("level", e.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor="job-salary">{t("fSalary")}</FieldLabel>
                <Input id="job-salary" placeholder={t("fSalaryPh")} value={form.salary} onChange={(e) => set("salary", e.target.value)} />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="job-posted">{t("fPosted")}</FieldLabel>
                <Input id="job-posted" type="date" value={form.postedAt} onChange={(e) => set("postedAt", e.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor="job-deadline">{t("fDeadline")}</FieldLabel>
                <Input id="job-deadline" type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} />
              </Field>
            </div>

            <Field>
              <FieldLabel id="job-interest-label">{t("fInterest")}</FieldLabel>
              <div className="flex items-center gap-3" onMouseLeave={() => setHover(0)}>
                <ToggleGroup
                  type="single"
                  size="sm"
                  spacing={0}
                  value={form.interest ? String(form.interest) : ""}
                  onValueChange={(v) => set("interest", v ? Number(v) : 0)}
                  aria-labelledby="job-interest-label"
                >
                  {[1, 2, 3, 4, 5].map((n) => {
                    const lit = n <= (hover || form.interest)
                    return (
                      <ToggleGroupItem
                        key={n}
                        value={String(n)}
                        aria-label={`${n} · ${t(`interest${n}` as Key)}`}
                        onMouseEnter={() => setHover(n)}
                        className="data-[state=on]:bg-transparent hover:bg-transparent"
                      >
                        <Star className={cn("size-5 transition-all", lit ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40", n === form.interest && !hover && "scale-110")} />
                      </ToggleGroupItem>
                    )
                  })}
                </ToggleGroup>
                <span className={cn("text-sm font-medium", hover || form.interest ? "text-foreground" : "text-muted-foreground")}>
                  {hover || form.interest ? t(`interest${hover || form.interest}` as Key) : ""}
                </span>
              </div>
              <FieldDescription>{t("fInterestHint")}</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="job-note">{t("fNote")}</FieldLabel>
              <Textarea id="job-note" rows={2} value={form.note} onChange={(e) => set("note", e.target.value)} />
            </Field>

            <FieldSeparator />

            <Field>
              <FieldLabel htmlFor="job-description">{t("fDescription", { n: form.description.length })}</FieldLabel>
              <InputGroup>
                <InputGroupTextarea
                  id="job-description"
                  className="min-h-72 font-mono text-xs leading-relaxed"
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                />
                <InputGroupAddon align="block-end">
                  <InputGroupButton size="sm" className="ml-auto" onClick={copyDescription}>
                    <Copy data-icon="inline-start" />
                    {t("copyAll")}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>{t("fDescriptionHint")}</FieldDescription>
            </Field>
          </FieldGroup>

          {askDiscard ? (
            <DrawerFooter className="flex-row flex-wrap items-center justify-end" role="alertdialog" aria-label={t("discardTitle")}>
              <span className="mr-auto text-sm font-medium">{t("discardTitle")}</span>
              <Button type="button" variant="outline" onClick={() => { setBase(null); onOpenChange(false) }}>
                {t("discard")}
              </Button>
              <Button type="button" autoFocus onClick={() => setAskDiscard(false)}>
                {t("keepEditing")}
              </Button>
            </DrawerFooter>
          ) : (
          <DrawerFooter className="flex-row flex-wrap justify-end">
            <Button
              type="button"
              variant="ghost"
              className="text-destructive mr-auto"
              onClick={() => {
                onRemove(job.id)
                setBase(null)
                onOpenChange(false)
              }}
            >
              <Trash2 data-icon="inline-start" />
              {t("remove")}
            </Button>
            {job.status === "saved" && (
              <Button type="button" variant="outline" onClick={() => save("inbox")}>
                <Undo2 data-icon="inline-start" />
                {t("moveBack")}
              </Button>
            )}
            <Button type="button" variant="outline" onClick={requestClose}>
              {t("cancel")}
            </Button>
            <Button type="submit">
              <CircleCheck data-icon="inline-start" />
              {job.status === "inbox" ? t("confirmSave") : t("saveChanges")}
            </Button>
          </DrawerFooter>
          )}
        </form>
      </DrawerContent>
    </Drawer>
  )
}
