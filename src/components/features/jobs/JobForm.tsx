"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createJob, updateJob } from "@/app/actions/jobs";
import { useToast } from "@/components/ui/toast";
import { JOB_TYPES, WORK_MODES } from "@/lib/jobs/types";

export type JobFormInitial = {
  id?: string;
  companyId: string;
  title: string;
  description: string;
  requirements: string;
  location: string;
  type: string;
  workMode: string;
  salaryMin: string;
  salaryMax: string;
  salaryCurrency: string;
  expiresAt: string;
  status: string;
};

export function JobForm({
  companies,
  initial,
}: {
  companies: { id: string; name: string; myRole: string }[];
  initial?: JobFormInitial;
}) {
  const t = useTranslations("jobs");
  const tf = useTranslations("jobs.jobForm");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const isEdit = Boolean(initial?.id);

  const [companyId, setCompanyId] = useState(initial?.companyId ?? companies[0]?.id ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [requirements, setRequirements] = useState(initial?.requirements ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [type, setType] = useState(initial?.type ?? "full_time");
  const [workMode, setWorkMode] = useState(initial?.workMode ?? "onsite");
  const [salaryMin, setSalaryMin] = useState(initial?.salaryMin ?? "");
  const [salaryMax, setSalaryMax] = useState(initial?.salaryMax ?? "");
  const [currency, setCurrency] = useState(initial?.salaryCurrency ?? "USD");
  const [expiresAt, setExpiresAt] = useState(initial?.expiresAt ?? "");
  const [status, setStatus] = useState(initial?.status ?? "open");
  const [pending, setPending] = useState(false);

  const min = salaryMin ? Number(salaryMin) : null;
  const max = salaryMax ? Number(salaryMax) : null;
  const salaryInvalid = min != null && max != null && max <= min;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (salaryInvalid) {
      toast(tf("invalidSalary"), "error");
      return;
    }
    setPending(true);
    const payload = {
      companyId,
      title,
      description,
      requirements,
      location,
      type,
      workMode,
      salaryMin: min,
      salaryMax: max,
      salaryCurrency: currency,
      expiresAt: expiresAt || null,
      status,
      locale,
    };
    const result = isEdit
      ? await updateJob(initial!.id!, payload)
      : await createJob(payload);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(tf("saved"), "success");
    router.push("/employer");
    router.refresh();
  }

  if (companies.length === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm text-muted-foreground">{tf("noCompany")}</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-5">
        {!isEdit && (
          <div>
            <Label htmlFor="jf-company">{tf("company")}</Label>
            <Select
              id="jf-company"
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              required
            >
              <option value="">{tf("selectCompany")}</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
        )}
        <div>
          <Label htmlFor="jf-title">{tf("title")}</Label>
          <Input
            id="jf-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="jf-desc">{tf("description")}</Label>
          <Textarea
            id="jf-desc"
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="jf-req">{tf("requirements")}</Label>
          <Textarea
            id="jf-req"
            rows={3}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="jf-loc">{tf("location")}</Label>
            <Input
              id="jf-loc"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={tf("locationPlaceholder")}
            />
          </div>
          <div>
            <Label htmlFor="jf-type">{tf("type")}</Label>
            <Select
              id="jf-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              {JOB_TYPES.map((j) => (
                <option key={j} value={j}>
                  {t(`type.${j}`)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="jf-mode">{tf("workMode")}</Label>
            <Select
              id="jf-mode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
            >
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>
                  {t(`workMode.${m}`)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="jf-exp">{tf("expiresAt")}</Label>
            <Input
              id="jf-exp"
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
          </div>
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-foreground">
            {t("salary")}
          </legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="jf-smin">{tf("salaryMin")}</Label>
              <Input
                id="jf-smin"
                type="number"
                min={0}
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="jf-smax">{tf("salaryMax")}</Label>
              <Input
                id="jf-smax"
                type="number"
                min={0}
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="jf-cur">{tf("salaryCurrency")}</Label>
              <Input
                id="jf-cur"
                maxLength={3}
                value={currency}
                onChange={(e) => setCurrency(e.target.value.toUpperCase())}
              />
            </div>
          </div>
          {salaryInvalid && (
            <p className="mt-1 text-xs text-destructive">{tf("invalidSalary")}</p>
          )}
        </fieldset>
        {isEdit && (
          <div>
            <Label htmlFor="jf-status">{tf("status")}</Label>
            <Select
              id="jf-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {["draft", "open", "paused", "closed"].map((s) => (
                <option key={s} value={s}>
                  {t(`status.${s}`)}
                </option>
              ))}
            </Select>
          </div>
        )}
        <Button type="submit" disabled={pending || !companyId || !title.trim() || !description.trim()}>
          {pending ? tf("saving") : isEdit ? tf("save") : tf("publish")}
        </Button>
      </form>
    </Card>
  );
}
