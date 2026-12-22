"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { deletePost } from "@/app/actions/community";
import { useToast } from "@/components/ui/toast";
import { EditPostDialog } from "./EditPostDialog";

export function PostManageButtons({
  postId,
  communityId,
  title,
  body,
  type,
}: {
  postId: string;
  communityId: string;
  title: string;
  body: string;
  type: string;
}) {
  const t = useTranslations("communities");
  const router = useRouter();
  const { toast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function remove() {
    if (!window.confirm(t("confirmDelete"))) return;
    setPending(true);
    const result = await deletePost(postId);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("postDeleted"), "success");
    router.push(`/communities/${communityId}`);
    router.refresh();
  }

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
        {t("edit")}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={remove}
        disabled={pending}
        className="text-destructive hover:text-destructive"
      >
        {t("delete")}
      </Button>
      <EditPostDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        postId={postId}
        initialTitle={title}
        initialBody={body}
        initialType={type}
      />
    </div>
  );
}
