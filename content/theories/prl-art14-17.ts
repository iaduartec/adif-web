import type { TheoryClaim, TheoryConcept, TheorySection } from "../lesson-theory";

const boeUrl = "https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292";

const pendingReview = {
  status: "needs_review" as const,
  confidence: {
    level: "medium" as const,
    reason: "Redacción contrastada inicialmente con el BOE; pendiente de revisión académica independiente.",
  },
};

function claim(id: string, text: string, legalBasis: string[]): TheoryClaim {
  return {
    id,
    text,
    kind: "normative",
    legalBasis,
    review: pendingReview,
  };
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

export const prlArt14to17Sources: TheorySection["sources"] = [
  legalSource("prl-lprl-art14-1", "Artículo 14.1", "Derecho a protección eficaz y deber correlativo de protección; derechos que lo integran."),
  legalSource("prl-lprl-art14-2", "Artículo 14.2", "Garantía empresarial, integración preventiva, seguimiento permanente y adaptación de medidas."),
  legalSource("prl-lprl-art14-4-5", "Artículo 14.4 y 14.5", "La asignación de funciones y los servicios externos no eximen al empresario; coste preventivo a cargo del empleador."),
  legalSource("prl-lprl-art15-1", "Artículo 15.1, letras a–i", "Principios generales de la acción preventiva."),
  legalSource("prl-lprl-art15-2-3", "Artículo 15.2–3", "Capacidades profesionales al asignar tareas y acceso informado a zonas de riesgo grave y específico."),
  legalSource("prl-lprl-art15-4", "Artículo 15.4", "Previsión de distracciones e imprudencias no temerarias y condiciones para medidas con riesgos adicionales."),
  legalSource("prl-lprl-art15-5", "Artículo 15.5", "Posibilidad de concertar seguros de riesgos derivados del trabajo."),
  legalSource("prl-lprl-art16-1", "Artículo 16.1", "Integración preventiva y contenido del plan de prevención de riesgos laborales."),
  legalSource("prl-lprl-art16-2-2a", "Artículo 16.2 y apartado 2.a", "Evaluación inicial, sus factores, actualización y controles periódicos."),
  legalSource("prl-lprl-art16-2b", "Artículo 16.2.b", "Planificación cuando la evaluación revela riesgos, ejecución, seguimiento y modificación."),
  legalSource("prl-lprl-art16-2bis-3", "Artículo 16.2 bis y 3", "Simplificación sin bajar protección e investigación de daños o indicios de insuficiencia."),
  legalSource("prl-lprl-art17-1", "Artículo 17.1", "Adecuación de equipos y limitación de uso y mantenimiento de equipos con riesgo específico."),
  legalSource("prl-lprl-art17-2", "Artículo 17.2", "Provisión y uso efectivo de EPI cuando sean necesarios; prioridad de protección colectiva y organizativa."),
];

export const prlArt14to17Concepts: TheoryConcept[] = [
  {
    id: "prl-art14-proteccion",
    title: "Derecho a protección eficaz y deber empresarial (artículo 14)",
    claims: [
      claim(
        "prl-art14-right-duty",
        "El derecho de las personas trabajadoras a una protección eficaz en seguridad y salud lleva aparejado el deber de protección del empresario y también de las Administraciones públicas respecto de su personal. Este derecho comprende información, consulta y participación, formación preventiva, interrupción de la actividad ante riesgo grave e inminente y vigilancia de la salud, en los términos de la Ley.",
        ["prl-lprl-art14-1"],
      ),
      claim(
        "prl-art14-permanent-duty",
        "El empresario debe garantizar la seguridad y salud en todos los aspectos relacionados con el trabajo, integrar la prevención y adoptar las medidas necesarias. Mantiene un seguimiento permanente para mejorar la identificación, evaluación y control de riesgos no evitados y los niveles de protección, y adapta las medidas cuando cambian las circunstancias del trabajo.",
        ["prl-lprl-art14-2"],
      ),
      claim(
        "prl-art14-no-delegation-release",
        "Las obligaciones de los trabajadores, la atribución de funciones preventivas y el recurso a entidades especializadas complementan la acción empresarial, pero no eximen al empresario de su deber. El coste de las medidas de seguridad y salud no debe recaer en modo alguno sobre los trabajadores.",
        ["prl-lprl-art14-4-5"],
      ),
    ],
  },
  {
    id: "prl-art15-principios",
    title: "Principios de la acción preventiva (artículo 15)",
    claims: [
      claim(
        "prl-art15-general-principles",
        "El artículo 15.1 enumera estos principios generales: evitar los riesgos; evaluar los que no se puedan evitar; combatirlos en su origen; adaptar el trabajo a la persona, incluidos el diseño de puestos y la elección de equipos y métodos; tener en cuenta la evolución de la técnica; sustituir lo peligroso por lo que entrañe poco o ningún peligro; planificar la prevención de forma coherente integrando técnica, organización, condiciones de trabajo, relaciones sociales y factores ambientales; anteponer la protección colectiva a la individual; y dar instrucciones debidas a los trabajadores.",
        ["prl-lprl-art15-1"],
      ),
      claim(
        "prl-art15-capacity-access",
        "Al asignar tareas, el empresario considera las capacidades profesionales de cada trabajador en seguridad y salud. Debe garantizar que solo accedan a zonas de riesgo grave y específico quienes hayan recibido información suficiente y adecuada.",
        ["prl-lprl-art15-2-3"],
      ),
      claim(
        "prl-art15-effectiveness",
        "La efectividad de las medidas preventivas debe prever las distracciones o imprudencias no temerarias que pueda cometer el trabajador. Una medida que implique riesgos adicionales solo puede adoptarse si estos son sustancialmente inferiores a los que pretende controlar y no hay una alternativa más segura.",
        ["prl-lprl-art15-4"],
      ),
      claim(
        "prl-art15-insurance",
        "La empresa respecto de sus trabajadores, los trabajadores autónomos respecto de sí mismos y las sociedades cooperativas respecto de sus socios cuya actividad consista en prestar trabajo personal pueden concertar seguros que cubran riesgos derivados del trabajo.",
        ["prl-lprl-art15-5"],
      ),
    ],
  },
  {
    id: "prl-art16-plan-evaluation",
    title: "Plan, evaluación y planificación preventiva (artículo 16)",
    claims: [
      claim(
        "prl-art16-plan",
        "La prevención se integra en el sistema general de gestión de la empresa, en el conjunto de sus actividades y en todos los niveles jerárquicos, mediante la implantación y aplicación de un plan de prevención de riesgos laborales. El plan recoge estructura organizativa, responsabilidades, funciones, prácticas, procedimientos, procesos y recursos necesarios.",
        ["prl-lprl-art16-1"],
      ),
      claim(
        "prl-art16-evaluation",
        "La evaluación de riesgos y la planificación preventiva son instrumentos esenciales del plan y pueden desarrollarse por fases programadas. La evaluación inicial considera, en general, la actividad, los puestos y las personas que los ocupan; también se realiza al elegir equipos, sustancias o preparados químicos y al acondicionar lugares de trabajo. Se actualiza cuando cambian las condiciones y se considera y revisa, si hace falta, tras daños para la salud. Si el resultado lo requiere, se hacen controles periódicos.",
        ["prl-lprl-art16-2-2a"],
      ),
      claim(
        "prl-art16-activity-planning",
        "Si la evaluación revela riesgos, el empresario planifica las actividades necesarias para eliminarlos o reducirlos y controlarlos. Para cada una fija plazo, responsables y recursos humanos y materiales; hace seguimiento continuo de su ejecución y modifica la actividad cuando los controles muestran que no protege adecuadamente.",
        ["prl-lprl-art16-2b"],
      ),
      claim(
        "prl-art16-simplification-investigation",
        "La planificación, el plan y la evaluación pueden realizarse de forma simplificada atendiendo a la plantilla y a la naturaleza y peligrosidad de la actividad, siempre que no baje el nivel de protección y se cumpla el desarrollo reglamentario. Si se produce un daño para la salud o la vigilancia de la salud aporta indicios de prevención insuficiente, el empresario lleva a cabo una investigación para detectar sus causas.",
        ["prl-lprl-art16-2bis-3"],
      ),
    ],
  },
  {
    id: "prl-art17-equipment-protection",
    title: "Equipos de trabajo y medios de protección (artículo 17)",
    claims: [
      claim(
        "prl-art17-work-equipment",
        "El empresario adopta medidas para que los equipos de trabajo sean adecuados a la labor, estén adaptados y protejan la seguridad y salud al usarlos. Si un equipo puede presentar un riesgo específico, su uso se reserva a las personas encargadas y las reparaciones, transformaciones, mantenimiento o conservación se asignan a trabajadores específicamente capacitados.",
        ["prl-lprl-art17-1"],
      ),
      claim(
        "prl-art17-ppe-last-resort",
        "Cuando la naturaleza del trabajo haga necesarios equipos de protección individual, el empresario proporciona EPI adecuados y vela por su uso efectivo. Se utilizan cuando los riesgos no pueden evitarse o limitarse suficientemente con protección colectiva o medidas, métodos o procedimientos de organización del trabajo.",
        ["prl-lprl-art17-2"],
      ),
    ],
  },
];
