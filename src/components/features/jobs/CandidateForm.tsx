"use client";

import { useRef, useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveCandidateProfile, uploadResume } from "@/app/actions/jobs";
import { useToast } from "@/components/ui/toast";
import type { CandidateProfile } from "@/lib/jobs/queries";

export function CandidateForm({
  initial,
}: {
  initial: CandidateProfile | null;
}) {
  const t = useTranslations("jobs.candidate");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [headline, setHeadline] = useState(initial?.headline ?? "");
  const [skills, setSkills] = useState((initial?.skills ?? []).join(", "));
  const [experience, setExperience] = useState(initial?.experience ?? "");
  const [visibility, setVisibility] = useState(initial?.visibility ?? "private");
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const result = await saveCandidateProfile({
      headline,
      skills: skills.split(","),
      experience,
      visibility,
      locale,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("saved"), "success");
    router.refresh();
  }

  async function onResume(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.set("resume", file);
    const result = await uploadResume(fd);
    setUploading(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("resumeUploaded"), "success");
    router.refresh();
  }

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-5">
        <div>
          <Label htmlFor="cp-headline">{t("headline")}</Label>
          <Input
            id="cp-headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder={t("headlinePlaceholder")}
          />
        </div>
        <div>
          <Label htmlFor="cp-skills">{t("skills")}</Label>
          <Input
            id="cp-skills"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder={t("skillsPlaceholder")}
          />
        </div>
        <div>
          <Label htmlFor="cp-exp">{t("experience")}</Label>
          <Textarea
            id="cp-exp"
            rows={6}
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder={t("experiencePlaceholder")}
          />
        </div>
        <div>
          <Label htmlFor="cp-vis">{t("visibility")}</Label>
          <Select
            id="cp-vis"
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
          >
            <option value="private">{t("visPrivate")}</option>
            <option value="members">{t("visMembers")}</option>
            <option value="public">{t("visPublic")}</option>
          </Select>
        </div>
        <div>
          <Label>{t("resume")}</Label>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={(e) => {
              onResume(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <div className="mt-1 flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? "…" : t("uploadResume")}
            </Button>
            <span className="text-xs text-muted-foreground">
              {initial?.resumePath ? "✓" : t("resumeHint")}
            </span>
          </div>
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "…" : t("saveProfile")}
        </Button>
      </form>
    </Card>
  );
}
