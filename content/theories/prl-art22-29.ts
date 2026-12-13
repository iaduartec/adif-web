import type { TheoryClaim, TheoryConcept, TheorySection } from "../lesson-theory";

const boeUrl = "https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292";

const pendingReview = {
  status: "needs_review" as const,
  confidence: {
    level: "medium" as const,
    reason: "Redacción contrastada inicialmente con el BOE; pendiente de revisión académica independiente.",
  },
};

function claim(
  id: string,
  text: string,
  legalBasis: string[],
  kind: TheoryClaim["kind"] = "normative",
): TheoryClaim {
  return { id, text, kind, legalBasis, review: pendingReview };
}

function legalSource(
  id: string,
  locator: string,
  excerpt: string,
): TheorySection["sources"][number] {
  return {
    id,
    sourceId: "Ley 31/1995",
    sourceVersion: "consolidated-page-2026-11-02",
    verifiedAt: "2026-11-02",
    sourceTitle: "Ley 31/1995, de 8 de noviembre, de prevención de riesgos laborales",
    sourceUrl: boeUrl,
    locator,
    excerpt,
  };
}

export const prlArt22to29Sources: TheorySection["sources"] = [
  legalSource("prl-lprl-art41-1-final", "Artículo 41.1, último párrafo", "Información necesaria para que los equipos suministrados se utilicen sin riesgos para seguridad y salud."),
  legalSource("prl-lprl-art22-1", "Artículo 22.1", "Vigilancia periódica según riesgos; consentimiento como regla y excepciones tasadas, previo informe de la representación."),
  legalSource("prl-lprl-art22-2", "Artículo 22.2", "Intimidad, dignidad y confidencialidad en la vigilancia y control de la salud."),
  legalSource("prl-lprl-art22-3-4", "Artículo 22.3–4", "Comunicación de resultados; límites de uso y acceso a datos médicos; comunicación preventiva de conclusiones de aptitud y protección."),
  legalSource("prl-lprl-art22-5-6", "Artículo 22.5–6", "Vigilancia prolongada tras el empleo si la naturaleza de los riesgos lo requiere y ejecución por personal sanitario acreditado."),
  legalSource("prl-lprl-art23-1abc", "Artículo 23.1, letras a–c", "Plan de prevención, evaluación de riesgos y controles periódicos, planificación preventiva y medidas de protección."),
  legalSource("prl-lprl-art23-1de", "Artículo 23.1, letras d–e", "Registros de vigilancia de la salud y accidentes o enfermedades con incapacidad superior a un día de trabajo."),
  legalSource("prl-lprl-art23-2-4", "Artículo 23.2–4", "Remisión al cese, notificación escrita de daños y disponibilidad documental para autoridades sanitarias."),
  legalSource("prl-lprl-art24-1", "Artículo 24.1", "Cooperación y medios de coordinación cuando concurren empresas en un mismo centro de trabajo."),
  legalSource("prl-lprl-art24-2", "Artículo 24.2", "Información e instrucciones del titular del centro a otros empresarios sobre riesgos, medidas preventivas y emergencias."),
  legalSource("prl-lprl-art24-3", "Artículo 24.3", "Vigilancia de contratistas y subcontratistas en obras o servicios de la propia actividad realizados en centros propios."),
  legalSource("prl-lprl-art24-4", "Artículo 24.4", "Extensión condicionada de obligaciones del artículo 41.1 a operaciones con equipos o materiales de la empresa principal fuera de sus centros."),
  legalSource("prl-lprl-art24-5-6", "Artículo 24.5–6", "Cooperación, información e instrucción para autónomos concurrentes y desarrollo reglamentario."),
  legalSource("prl-lprl-art25-1", "Artículo 25.1", "Protección específica, evaluación y prohibición de emplear en puestos que puedan generar peligro por sensibilidad o falta de aptitud psicofísica transitoria."),
  legalSource("prl-lprl-art25-2", "Artículo 25.2", "Evaluación de riesgos que incidan en la función de procreación, fertilidad o desarrollo de la descendencia."),
  legalSource("prl-lprl-art26-1", "Artículo 26.1", "Evaluación de exposición durante embarazo o parto reciente y adaptación de condiciones o tiempo, incluido trabajo nocturno o a turnos si es necesario."),
  legalSource("prl-lprl-art26-2", "Artículo 26.2", "Cambio a puesto compatible cuando no sea posible adaptar o persista riesgo, con certificación médica e identificación consultada de puestos exentos."),
  legalSource("prl-lprl-art26-3", "Artículo 26.3", "Suspensión por riesgo durante el embarazo si el cambio no es técnica u objetivamente posible o no puede razonablemente exigirse."),
  legalSource("prl-lprl-art26-4", "Artículo 26.4", "Aplicación durante lactancia natural bajo condiciones y certificaciones; posible suspensión si el hijo es menor de nueve meses."),
  legalSource("prl-lprl-art26-5", "Artículo 26.5", "Permiso retribuido para exámenes prenatales y preparación al parto, con aviso y justificación dentro de jornada."),
  legalSource("prl-lprl-art27-1", "Artículo 27.1", "Evaluación previa a incorporación de menores de 18 años y a cambios importantes; información a jóvenes y a quienes intervinieron en su contratación como padres o tutores."),
  legalSource("prl-lprl-art27-2", "Artículo 27.2", "El Gobierno establece limitaciones a la contratación de menores de 18 en trabajos con riesgos específicos."),
  legalSource("prl-lprl-art28-1", "Artículo 28.1", "Igual nivel de protección para relaciones temporales, de duración determinada y de trabajo temporal."),
  legalSource("prl-lprl-art28-2", "Artículo 28.2", "Información previa al inicio y formación suficiente y adecuada al puesto, cualificación, experiencia y riesgos."),
  legalSource("prl-lprl-art28-3", "Artículo 28.3", "Derecho a vigilancia periódica de la salud en los términos de la vigilancia de salud prevista por la Ley y sus normas de desarrollo."),
  legalSource("prl-lprl-art28-4", "Artículo 28.4", "Información al personal designado o servicio preventivo sobre incorporaciones, en la medida necesaria."),
  legalSource("prl-lprl-art28-5", "Artículo 28.5", "Distribución de responsabilidades e información entre empresa usuaria y ETT, y derechos de representación."),
  legalSource("prl-lprl-art29-1", "Artículo 29.1", "Deber individual de velar por la propia seguridad y la de otras personas, según posibilidades, formación, medidas e instrucciones."),
  legalSource("prl-lprl-art29-2", "Artículo 29.2, ordinales 1.º–6.º", "Uso seguro de medios y EPI, dispositivos de seguridad, comunicación inmediata de riesgos, cumplimiento de obligaciones y cooperación."),
  legalSource("prl-lprl-art29-3", "Artículo 29.3", "Incumplimiento como falta laboral o disciplinaria y aplicación a socios cooperativistas con precisiones de sus reglamentos internos."),
];

export const prlArt22to29Concepts: TheoryConcept[] = [
  {
    id: "prl-art22-health-surveillance",
    title: "Vigilancia de la salud: consentimiento, confidencialidad y garantías (artículo 22)",
    claims: [
      claim(
        "prl-art22-consent-exceptions",
        "El empresario garantiza vigilancia periódica de la salud según los riesgos del trabajo. La regla es el consentimiento de la persona trabajadora. Solo cabe exceptuarlo, previo informe de los representantes, cuando el reconocimiento sea imprescindible para evaluar efectos de las condiciones de trabajo o verificar un peligro para la propia persona, otros trabajadores u otras personas relacionadas con la empresa, o cuando una disposición legal lo establezca para riesgos específicos y actividades de especial peligrosidad. En todo caso se eligen pruebas con las menores molestias y proporcionales al riesgo.",
        ["prl-lprl-art22-1"],
      ),
      claim(
        "prl-art22-confidentiality",
        "La vigilancia debe respetar intimidad, dignidad y confidencialidad de toda la información de salud. Los resultados se comunican a la persona afectada y no se usan de forma discriminatoria ni en su perjuicio. El acceso a datos médicos personales se limita al personal médico y a las autoridades sanitarias que vigilan la salud; no se facilitan al empresario ni a otras personas sin consentimiento expreso. El empresario y quienes tienen responsabilidades preventivas reciben las conclusiones sobre aptitud para el puesto y necesidad de introducir o mejorar medidas preventivas, no el historial médico personal.",
        ["prl-lprl-art22-2", "prl-lprl-art22-3-4"],
      ),
      claim(
        "prl-art22-after-employment",
        "Cuando la naturaleza de los riesgos inherentes al trabajo lo haga necesario, el derecho a vigilancia periódica se prolonga tras finalizar la relación laboral, en los términos reglamentarios. La vigilancia y el control los realiza personal sanitario con competencia técnica, formación y capacidad acreditada.",
        ["prl-lprl-art22-5-6"],
      ),
    ],
  },
  {
    id: "prl-art23-documentation",
    title: "Documentación preventiva y notificación de daños (artículo 23)",
    claims: [
      claim(
        "prl-art23-documents",
        "El empresario elabora y conserva a disposición de la autoridad laboral: el plan de prevención; la evaluación de riesgos, incluidos los controles periódicos; y la planificación preventiva, incluidas las medidas de protección y, en su caso, el material protector que deba usarse.",
        ["prl-lprl-art23-1abc"],
      ),
      claim(
        "prl-art23-health-accidents",
        "La documentación incluye la práctica de los controles de salud y sus conclusiones con las limitaciones legales sobre conclusiones preventivas, y la relación de accidentes y enfermedades profesionales que hayan causado una incapacidad laboral superior a un día de trabajo; en esos casos también se notifica el daño por escrito a la autoridad laboral.",
        ["prl-lprl-art23-1de"],
      ),
      claim(
        "prl-art23-submission",
        "Al cesar la actividad, la empresa remite a la autoridad laboral la documentación preventiva exigida. El empresario notifica por escrito a la autoridad laboral los daños para la salud causados por el trabajo según el procedimiento reglamentario, y pone la documentación a disposición de las autoridades sanitarias.",
        ["prl-lprl-art23-2-4"],
      ),
    ],
  },
  {
    id: "prl-art24-coordination",
    title: "Coordinación de actividades empresariales (artículo 24)",
    claims: [
      claim(
        "prl-art24-concurrent-companies",
        "Cuando trabajadores de dos o más empresas realizan actividades en un mismo centro, las empresas cooperan y establecen los medios de coordinación necesarios para proteger y prevenir riesgos e informar a sus respectivos trabajadores de acuerdo con las obligaciones legales de información.",
        ["prl-lprl-art24-1"],
      ),
      claim(
        "prl-art24-workplace-holder",
        "El empresario titular del centro adopta medidas para que los otros empresarios que trabajan allí reciban información e instrucciones adecuadas sobre riesgos del centro, medidas preventivas y de protección, y emergencias, para que las comuniquen a sus trabajadores.",
        ["prl-lprl-art24-2"],
      ),
      claim(
        "prl-art24-own-activity-contracts",
        "Si una empresa contrata o subcontrata obras o servicios de su propia actividad para ejecutarlos en sus propios centros, debe vigilar que contratistas y subcontratistas cumplan la normativa preventiva.",
        ["prl-lprl-art24-3"],
      ),
      claim(
        "prl-art24-supplied-equipment-away",
        "En operaciones contratadas fuera de los centros de la empresa principal, se extienden las obligaciones del último párrafo del artículo 41.1 cuando trabajadores de la contratista o subcontratista deban operar maquinaria, equipos, productos, materias primas o útiles proporcionados por la principal. La aplicación de esta regla depende de esas condiciones.",
        ["prl-lprl-art24-4", "prl-lprl-art41-1-final"],
      ),
      claim(
        "prl-art24-self-employed",
        "Los deberes de cooperación e información e instrucción de los apartados 1 y 2 también alcanzan a trabajadores autónomos que desarrollen actividades en esos centros. El artículo prevé desarrollo reglamentario de sus obligaciones.",
        ["prl-lprl-art24-5-6"],
      ),
    ],
  },
  {
    id: "prl-art25-sensitive-workers",
    title: "Personas especialmente sensibles y función de procreación (artículo 25)",
    claims: [
      claim(
        "prl-art25-sensitive-protection",
        "El empresario protege específicamente a quienes, por características personales o estado biológico conocido —incluida discapacidad física, psíquica o sensorial reconocida— sean especialmente sensibles a riesgos laborales. Debe considerar esos factores en la evaluación y adoptar las medidas necesarias. No se emplea a una persona en puestos donde, por esos factores, pueda ponerse en peligro ella, otros trabajadores u otras personas relacionadas con la empresa; tampoco, en general, si un estado transitorio manifiesto no responde a las exigencias psicofísicas del puesto.",
        ["prl-lprl-art25-1"],
      ),
      claim(
        "prl-art25-procreation",
        "La evaluación también considera riesgos que puedan incidir en la función de procreación, en particular exposición a agentes físicos, químicos o biológicos con posibles efectos mutagénicos o tóxicos para la procreación, la fertilidad o el desarrollo de la descendencia, para adoptar medidas preventivas necesarias.",
        ["prl-lprl-art25-2"],
      ),
    ],
  },
  {
    id: "prl-art26-maternity",
    title: "Protección durante embarazo, parto reciente y lactancia natural (artículo 26)",
    claims: [
      claim(
        "prl-art26-risk-assessment-adaptation",
        "La evaluación determina naturaleza, grado y duración de la exposición de trabajadoras embarazadas o en situación de parto reciente a agentes, procedimientos o condiciones con posible efecto negativo en su salud o en la del feto, en actividades con riesgo específico. Si la evaluación revela riesgo o posible repercusión en embarazo o lactancia, el empresario evita la exposición adaptando condiciones o tiempo de trabajo; cuando sea necesario, incluye no realizar trabajo nocturno o a turnos.",
        ["prl-lprl-art26-1"],
      ),
      claim(
        "prl-art26-compatible-job",
        "Si no es posible adaptar condiciones o tiempo, o persiste un posible efecto negativo para la trabajadora embarazada o el feto, certificado por los servicios médicos del INSS o de la Mutua que cubra los riesgos profesionales, con informe del médico del Servicio Nacional de Salud que la asiste, debe asignarse una función o puesto distinto compatible. Tras consultar a representantes, el empresario determina los puestos exentos de riesgo. El cambio sigue las reglas de movilidad funcional y dura hasta que pueda volver al puesto anterior; si no hay puesto compatible dentro del grupo o categoría equivalente, puede destinarse a otro conservando el conjunto de retribuciones del puesto de origen.",
        ["prl-lprl-art26-2"],
      ),
      claim(
        "prl-art26-pregnancy-suspension",
        "La suspensión del contrato por riesgo durante el embarazo puede declararse si el cambio de puesto no es técnica u objetivamente posible o no puede razonablemente exigirse por motivos justificados. Dura el tiempo necesario para proteger la seguridad o salud y mientras persista la imposibilidad de reincorporarse al puesto anterior o a otro compatible.",
        ["prl-lprl-art26-3"],
      ),
      claim(
        "prl-art26-lactation",
        "Durante la lactancia natural, las medidas de evaluación, adaptación y cambio de puesto previstas para embarazo se aplican si las condiciones pueden afectar negativamente a la salud de la mujer o del hijo, con certificación de los servicios médicos del INSS o Mutua y el informe del médico del Servicio Nacional de Salud que asista a la trabajadora o al hijo. Puede declararse suspensión por riesgo durante lactancia natural de hijos menores de nueve meses si el cambio de puesto no resulta técnica u objetivamente posible o no pueda razonablemente exigirse por motivos justificados.",
        ["prl-lprl-art26-4"],
      ),
      claim(
        "prl-art26-paid-appointments",
        "Las trabajadoras embarazadas pueden ausentarse con derecho a remuneración para exámenes prenatales y técnicas de preparación al parto, previo aviso al empresario y justificación de que deben realizarse dentro de la jornada.",
        ["prl-lprl-art26-5"],
      ),
    ],
  },
  {
    id: "prl-art27-young-workers",
    title: "Evaluación y limitaciones para menores de edad (artículo 27)",
    claims: [
      claim(
        "prl-art27-assessment-information",
        "Antes de incorporar a una persona menor de 18 años y antes de cualquier cambio importante en sus condiciones, el empresario evalúa el puesto y naturaleza, grado y duración de exposición a agentes, procesos o condiciones con riesgo específico. Considera especialmente falta de experiencia, inmadurez para valorar riesgos y desarrollo incompleto, e informa de riesgos y medidas al joven y a sus padres o tutores que intervinieron en la contratación.",
        ["prl-lprl-art27-1"],
      ),
      claim(
        "prl-art27-government-limitations",
        "El artículo 27.2 encarga al Gobierno establecer limitaciones a la contratación de menores de 18 años en trabajos con riesgos específicos; no formula por sí mismo una prohibición general de contratar a toda persona menor de edad.",
        ["prl-lprl-art27-2"],
        "interpretative",
      ),
    ],
  },
  {
    id: "prl-art28-temporary-agency-workers",
    title: "Relaciones temporales y empresas de trabajo temporal (artículo 28)",
    claims: [
      claim(
        "prl-art28-equal-protection",
        "Las personas con contratos temporales o de duración determinada y quienes son contratadas por una empresa de trabajo temporal (ETT) tienen el mismo nivel de protección en seguridad y salud que el resto de trabajadores de la empresa donde prestan servicios. El tipo o duración del contrato no justifica diferencias de trato en seguridad y salud y la Ley y sus normas de desarrollo se aplican plenamente.",
        ["prl-lprl-art28-1"],
      ),
      claim(
        "prl-art28-prior-information-training",
        "Antes de empezar, deben recibir información sobre riesgos, cualificaciones o aptitudes profesionales necesarias, controles médicos especiales, riesgos específicos del puesto y medidas de protección y prevención. Reciben formación suficiente y adecuada al puesto, tomando en cuenta su cualificación, experiencia y riesgos.",
        ["prl-lprl-art28-2"],
      ),
      claim(
        "prl-art28-health-surveillance",
        "Estos trabajadores tienen derecho a vigilancia periódica de la salud en los términos de la vigilancia de salud prevista por la Ley y sus normas de desarrollo.",
        ["prl-lprl-art28-3"],
      ),
      claim(
        "prl-art28-prevention-service-notice",
        "El empresario informa a las personas trabajadoras designadas para actividades preventivas o al servicio de prevención de la incorporación de estos trabajadores, en la medida necesaria para que puedan atender adecuadamente a toda la plantilla.",
        ["prl-lprl-art28-4"],
      ),
      claim(
        "prl-art28-ett-responsibility-split",
        "En una relación por ETT, la empresa usuaria responde de las condiciones de ejecución del trabajo relacionadas con la protección de seguridad y salud, y de las obligaciones de información de los apartados 2 y 4. La ETT responde de formación y vigilancia de la salud conforme a los apartados 2 y 3. Antes de la adscripción, la usuaria informa a la ETT de características del puesto y cualificaciones; la ETT lo comunica a los trabajadores. La usuaria informa a sus representantes sobre la adscripción, y los trabajadores puestos a disposición pueden dirigirse a ellos para ejercer sus derechos.",
        ["prl-lprl-art28-5"],
      ),
    ],
  },
  {
    id: "prl-art29-worker-duties",
    title: "Obligaciones de los trabajadores y consecuencias del incumplimiento (artículo 29)",
    claims: [
      claim(
        "prl-art29-general-duty",
        "Cada trabajador debe velar, según sus posibilidades y cumpliendo las medidas preventivas adoptadas, por su seguridad y salud y por la de otras personas a las que pueda afectar su actividad profesional mediante actos u omisiones, de acuerdo con su formación y las instrucciones del empresario.",
        ["prl-lprl-art29-1"],
      ),
      claim(
        "prl-art29-specific-duties",
        "Con arreglo a su formación e instrucciones, el trabajador debe: usar adecuadamente máquinas, herramientas, sustancias peligrosas, transporte y demás medios según su naturaleza y riesgos previsibles; utilizar correctamente los medios y equipos de protección facilitados; no desactivar y sí utilizar correctamente los dispositivos de seguridad; informar inmediatamente al superior directo y a los responsables o servicio preventivo de situaciones que, por motivos razonables, considere riesgosas; contribuir a las obligaciones fijadas por la autoridad competente; y cooperar con el empresario para mantener condiciones seguras.",
        ["prl-lprl-art29-2"],
      ),
      claim(
        "prl-art29-consequences",
        "El incumplimiento de las obligaciones de los apartados 1 y 2 tiene consideración de incumplimiento laboral según el Estatuto de los Trabajadores o de falta conforme al régimen disciplinario aplicable a funcionarios o personal estatutario. También alcanza a socios cooperativistas cuya actividad consista en prestar su trabajo, con las precisiones de sus Reglamentos de Régimen Interno.",
        ["prl-lprl-art29-3"],
      ),
    ],
  },
];
