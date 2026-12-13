import { NextResponse } from "next/server";
import { z } from "zod";
import { originalPracticeDomainSchema } from "../../../lib/content/original-practice-schema";
import { createServerClient } from "../../../lib/supabase/server";

const createSchema = z.object({
  domain: originalPracticeDomainSchema,
  topicId: z.string().nullable().optional(),
  mode: z.enum(["training", "practice"]),
  questionIds: z.array(z.string().trim().min(1)).min(1).max(100)
    .refine((questionIds) => new Set(questionIds).size === questionIds.length, "IDs duplicados."),
  clientEventId: z.uuid(),
}).strict();

export async function POST(request: Request) {
  let input: z.infer<typeof createSchema>;
  try {
    const body: unknown = await request.json();
    input = createSchema.parse(body);
  } catch {
    return NextResponse.json({ error: "Solicitud inválida.", retryable: false }, { status: 400 });
  }

  try {
    const supabase = await createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "No autenticado.", retryable: false }, { status: 401 });

    const { data, error } = await supabase.rpc("create_practice_session", {
      p_domain: input.domain,
      p_topic_id: input.topicId ?? null,
      p_mode: input.mode,
      p_question_ids: input.questionIds,
      p_client_event_id: input.clientEventId,
    });

    if (error) {
      if (error.code === "23514") {
        if (error.message === "Idempotency key was already used with a different payload.") {
          return NextResponse.json({
            error: "La clave de idempotencia ya se usó con otra solicitud.",
            retryable: false,
          }, { status: 409 });
        }
        if (error.message === "Question IDs are not eligible for this original-practice domain and topic.") {
          return NextResponse.json({
            error: "El bloque contiene preguntas no disponibles para el dominio o tema.",
            retryable: false,
          }, { status: 400 });
        }
        return NextResponse.json({ error: "La solicitud no ha superado la validación.", retryable: false }, { status: 400 });
      }
      return NextResponse.json({ error: "No se ha podido crear la sesión.", retryable: true }, { status: 503 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Servicio no disponible.", retryable: true }, { status: 503 });
  }
}
