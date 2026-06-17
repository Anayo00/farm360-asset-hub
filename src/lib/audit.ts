import { supabase } from "@/integrations/supabase/client";

type AuditAction =
  | "project.create" | "project.update" | "project.delete"
  | "lead.status_change" | "lead.update" | "lead.delete" | "lead.assign"
  | "update.create" | "update.delete"
  | "report.generate" | "report.send" | "report.delete"
  | "media.upload" | "media.delete";

export async function logAudit(
  action: AuditAction,
  entity_type: string,
  entity_id: string | null,
  summary: string,
  metadata: Record<string, unknown> = {},
) {
  try {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await supabase.from("audit_logs").insert({
      actor_id: data.user.id,
      actor_email: data.user.email ?? null,
      action,
      entity_type,
      entity_id,
      summary,
      metadata: metadata as never,
    });
  } catch (e) {
    // never block the UI on audit failures
    console.warn("audit log failed", e);
  }
}
