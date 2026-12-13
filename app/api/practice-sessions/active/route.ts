import { NextResponse } from "next/server";
import { z } from "zod";
import { originalPracticeDomainSchema } from "../../../../lib/content/original-practice-schema";
import { createServerClient } from "../../../../lib/supabase/server";

const sessionStatusSchema = z.enum(["CREATED", "IN_PROGRESS", "SUBMITTED", "COMPLETED", "ABANDONED"]);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawDomain = url.searchParams.get("domain");
  const rawStatus = url.searchParams.get("status") ?? "IN_PROGRESS";
  const domain = rawDomain === null ? null : originalPracticeDomainSchema.safeParse(rawDomain);
  const status = sessionStatusSchema.safeParse(rawStatus);
  if ((rawDomain !== null && !domain?.success) || !status.success) {
    return NextResponse.json({ error: "Filtro inválido.", retryable: false }, { status: 400 });
  }

  try {
    const supabase = await createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "No autenticado.", retryable: false }, { status: 401 });

    let query = supabase
      .from("practice_sessions")
      .select("id, domain, topic_id, mode, question_count, question_ids, status, version, started_at, completed_at, total_elapsed_ms")
      .eq("user_id", user.id)
      .eq("status", status.data);
    if (domain?.success) query = query.eq("domain", domain.data);
    const { data, error } = await query
      .order("updated_at", { ascending: false })
      .limit(10);

    if (error) {
      return NextResponse.json({ error: "No se han podido obtener las sesiones.", retryable: true }, { status: 503 });
    }

    return NextResponse.json({ sessions: data ?? [] });
  } catch {
    return NextResponse.json({ error: "Servicio no disponible.", retryable: true }, { status: 503 });
  }
}
