import type { TheorySection } from "../lesson-theory";

const sourceUrl = "https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292";
const sourceTitle = "Ley 31/1995, de 8 de noviembre, de prevención de riesgos laborales";

function source(id: string, locator: string, excerpt: string) {
  return {
    id,
    sourceId: "Ley 31/1995",
    sourceVersion: "consolidated-page-2026-11-02",
    verifiedAt: "2026-11-02",
    sourceTitle,
    sourceUrl,
    locator,
    excerpt,
  };
}

function claim(
  id: string,
  text: string,
  legalBasis: string[],
  kind: "normative" | "interpretative" | "didactic" = "normative",
) {
  return {
    id,
    text,
    kind,
    legalBasis,
    review: {
      status: "needs_review" as const,
      confidence: {
        level: "medium" as const,
        reason: "Paráfrasis de estudio contrastada con el texto consolidado del BOE, cuya última actualización se publicó el 09-04-2026; revisión académica independiente pendiente.",
      },
    },
  };
}

export const prlArt18To21Sources: TheorySection["sources"] = [
  source("prl-18-1-abc", "Artículo 18.1.a–c", "Información sobre riesgos laborales, medidas de protección y prevención, y medidas de emergencia del artículo 20."),
  source("prl-18-1-routing", "Artículo 18.1, regla de comunicación a través de representantes y comunicación directa", "Si hay representantes, la información se facilita a través de ellos; cada trabajador recibe directamente la información sobre los riesgos específicos de su puesto y las medidas correspondientes."),
  source("prl-18-2", "Artículo 18.2", "Consulta, participación y propuestas de los trabajadores en cuestiones de seguridad y salud."),
  source("prl-19-1", "Artículo 19.1", "Formación teórica y práctica, suficiente y adecuada; momentos, adaptación al puesto y evolución de los riesgos."),
  source("prl-19-2", "Artículo 19.2", "Formación dentro de la jornada cuando sea posible, descuento del tiempo cuando no lo sea y ausencia de coste para los trabajadores."),
  source("prl-20-p1", "Artículo 20, párrafo primero", "Análisis de emergencias, medidas, designación de personal encargado y comprobación periódica cuando proceda."),
  source("prl-20-p2", "Artículo 20, párrafo segundo", "Formación del personal designado, número suficiente y material adecuado."),
  source("prl-20-p3", "Artículo 20, párrafo tercero", "Relación con servicios externos para asegurar rapidez y eficacia."),
  source("prl-21-1-abc", "Artículo 21.1.a–c", "Deberes empresariales de información, instrucciones y habilitación para actuar ante un peligro grave e inminente."),
  source("prl-21-2", "Artículo 21.2", "Derecho individual a interrumpir la actividad y abandonar el lugar de trabajo, en caso necesario."),
  source("prl-21-3", "Artículo 21.3", "Acuerdo de paralización por representantes, comunicación inmediata, decisión de la autoridad en veinticuatro horas y vía urgente de Delegados de Prevención."),
  source("prl-21-4", "Artículo 21.4", "Protección frente a perjuicios por adoptar estas medidas, salvo mala fe o negligencia grave."),
];

export const prlArt18To21Concepts: TheorySection["concepts"] = [
  {
    id: "prl-art18-information-consultation",
    title: "Artículo 18 · Información, consulta y propuestas",
    claims: [
      claim("prl-18-information-scope", "La información preventiva cubre los riesgos que afectan a toda la empresa y a cada puesto o función, las medidas de protección y prevención aplicables, y las medidas de emergencia del artículo 20.", ["prl-18-1-abc", "prl-20-p1"]),
      claim("prl-18-information-routing", "Si la empresa tiene representantes de los trabajadores, el empresario facilita a través de ellos esa información general; además, informa directamente a cada trabajador de los riesgos específicos de su puesto o función y de las medidas de protección y prevención aplicables.", ["prl-18-1-routing"]),
      claim("prl-18-consultation", "El empresario consulta y permite la participación de los trabajadores en las cuestiones que afectan a la seguridad y salud. Los trabajadores pueden proponer mejoras al empresario y a los órganos de participación y representación.", ["prl-18-2"]),
    ],
  },
  {
    id: "prl-art19-training",
    title: "Artículo 19 · Formación preventiva",
    claims: [
      claim("prl-19-when-and-what", "El empresario garantiza a cada trabajador formación preventiva teórica y práctica, suficiente y adecuada, al contratarle cualquiera que sea la modalidad o duración; también cuando cambien sus funciones, se introduzcan tecnologías nuevas o cambien los equipos. La formación se centra en su puesto o función, se adapta a los riesgos y sus cambios, y se repite periódicamente si es necesario.", ["prl-19-1"]),
      claim("prl-19-time-and-cost", "La formación se imparte, siempre que sea posible, dentro de la jornada. Si se imparte fuera, se descuenta de la jornada el tiempo empleado. Puede ofrecerla la empresa con medios propios o mediante servicios ajenos; nunca corre a cargo del trabajador.", ["prl-19-2"]),
    ],
  },
  {
    id: "prl-art20-emergency",
    title: "Artículo 20 · Preparación ante emergencias",
    claims: [
      claim("prl-20-assess-and-plan", "El empresario analiza las posibles emergencias teniendo en cuenta el tamaño y la actividad de la empresa y la posible presencia de personas ajenas. Adopta medidas de primeros auxilios, lucha contra incendios y evacuación, designa al personal responsable y comprueba periódicamente, cuando proceda, que las medidas funcionan.", ["prl-20-p1"]),
      claim("prl-20-capacity", "El personal designado debe contar con la formación necesaria, ser suficiente en número y disponer del material adecuado según las circunstancias.", ["prl-20-p2"]),
      claim("prl-20-external-services", "El empresario organiza las relaciones necesarias con servicios externos —en particular para primeros auxilios, asistencia médica urgente, salvamento y lucha contra incendios— para asegurar rapidez y eficacia.", ["prl-20-p3"]),
    ],
  },
  {
    id: "prl-art21-serious-imminent-risk",
    title: "Artículo 21 · Riesgo grave e inminente",
    claims: [
      claim("prl-21-employer-information", "Si trabajadores están o pueden estar expuestos a riesgo grave e inminente por el trabajo, el empresario informa cuanto antes a las personas afectadas del riesgo y de las medidas de protección adoptadas o que deban adoptarse.", ["prl-21-1-abc"]),
      claim("prl-21-employer-stop-work", "Ante peligro grave, inminente e inevitable, el empresario adopta medidas e instrucciones para que los trabajadores interrumpan la actividad y, si es necesario, abandonen inmediatamente el lugar. No puede exigir que reanuden mientras persista el peligro, salvo excepción determinada reglamentariamente y debidamente justificada por razones de seguridad.", ["prl-21-1-abc"]),
      claim("prl-21-worker-action", "Si un trabajador no puede contactar con su superior ante peligro grave e inminente para su seguridad, la de otros trabajadores o la de terceros, el empresario debe disponer lo necesario para que pueda actuar según sus conocimientos y los medios técnicos disponibles. Además, el trabajador puede interrumpir la actividad y abandonar el lugar, en caso necesario, cuando considere que existe riesgo grave e inminente para su vida o salud.", ["prl-21-1-abc", "prl-21-2"]),
      claim("prl-21-representative-stop-work", "Cuando los trabajadores estén o puedan estar expuestos a un riesgo grave e inminente y el empresario no adopte o no permita las medidas necesarias, los representantes legales pueden acordar por mayoría de sus miembros la paralización de la actividad de las personas afectadas. Comunican el acuerdo de inmediato a la empresa y a la autoridad laboral, que lo anula o ratifica en veinticuatro horas. Si no es posible reunir a tiempo al órgano representativo, los Delegados de Prevención pueden acordarlo por mayoría.", ["prl-21-3"]),
      claim("prl-21-protection", "Los trabajadores o sus representantes no deben sufrir perjuicio por adoptar las medidas previstas en el artículo, salvo que hayan actuado de mala fe o con negligencia grave.", ["prl-21-4"]),
    ],
  },
];

export const prlArt18To21Theory: TheorySection = {
  sources: prlArt18To21Sources,
  introduction: [],
  concepts: prlArt18To21Concepts,
  examples: [],
  reviewTakeaways: [
    claim("prl-18-21-takeaway-18", "Recupera sin mirar: ¿qué información pasa por los representantes y qué debe comunicarse directamente a cada trabajador?", ["prl-18-1-routing"], "didactic"),
    claim("prl-18-21-takeaway-19", "Recupera sin mirar: ¿cuándo se da formación preventiva y qué ocurre con el tiempo y el coste si se imparte fuera de jornada?", ["prl-19-1", "prl-19-2"], "didactic"),
    claim("prl-18-21-takeaway-20", "Recupera sin mirar: ¿qué factores condicionan las medidas de emergencia y qué capacidad debe tener el personal designado?", ["prl-20-p1", "prl-20-p2", "prl-20-p3"], "didactic"),
    claim("prl-18-21-takeaway-21", "Recupera sin mirar: distingue la actuación del empresario, el derecho individual de interrupción y la paralización acordada por representantes.", ["prl-21-1-abc", "prl-21-2", "prl-21-3", "prl-21-4"], "didactic"),
  ],
};
