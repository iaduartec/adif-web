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

function claim(id: string, text: string, legalBasis: string[], kind: "normative" | "interpretative" | "didactic" = "normative") {
  return {
    id,
    text,
    kind,
    legalBasis,
    review: {
      status: "needs_review" as const,
      confidence: {
        level: "medium" as const,
        reason: "Paráfrasis de estudio cotejada con el texto consolidado del BOE, cuya última actualización se publicó el 09-04-2026; revisión académica independiente pendiente.",
      },
    },
  };
}

export const prlArt33To40Sources: TheorySection["sources"] = [
  source("prl-33-1-af", "Artículo 33.1.a–f", "Decisiones preventivas que el empresario consulta con antelación: organización del trabajo y tecnologías; prevención; emergencias; información/documentación; formación; y otras acciones con efectos sustanciales."),
  source("prl-33-2", "Artículo 33.2", "Si hay representantes de los trabajadores, las consultas del apartado 1 se realizan con ellos."),
  source("prl-34-1", "Artículo 34.1", "Derecho de participación y canalización en centros con seis o más trabajadores."),
  source("prl-34-2", "Artículo 34.2", "Papel de comités de empresa, delegados de personal y representantes sindicales en la defensa de intereses preventivos."),
  source("prl-34-3-intro", "Artículo 34.3, párrafo primero", "Adaptación del ejercicio de participación en las Administraciones públicas."),
  source("prl-34-3-ab", "Artículo 34.3.a–b", "La adaptación no puede afectar las competencias, facultades y garantías; debe fijar el ámbito de participación adecuado."),
  source("prl-34-3-cd", "Artículo 34.3.c–d", "Coordinación entre órganos y regla general de comité único con representación paritaria en el ámbito administrativo establecido; admite otros ámbitos por motivos previstos."),
  source("prl-35-1", "Artículo 35.1", "Definición de los Delegados de Prevención."),
  source("prl-35-2", "Artículo 35.2", "Designación y escala de Delegados de Prevención, incluidos los tramos hasta 49 personas y desde 50 en adelante."),
  source("prl-35-3-ab", "Artículo 35.3.a–b", "Cómputo de personal temporal para determinar el número de delegados."),
  source("prl-35-4", "Artículo 35.4", "Sistemas alternativos de designación y órganos específicos acordados mediante negociación colectiva o en el ámbito público."),
  source("prl-36-1-ad", "Artículo 36.1.a–d y párrafo final", "Competencias de los Delegados de Prevención y asunción de competencias del Comité cuando no exista por no alcanzarse el mínimo de plantilla."),
  source("prl-36-2-ag", "Artículo 36.2.a–g", "Facultades de acompañamiento, acceso a información, conocimiento de daños, recepción de información, visitas, propuestas y propuesta de paralización."),
  source("prl-36-3", "Artículo 36.3", "Plazo de informes de los Delegados y efecto de no emitirlos en plazo."),
  source("prl-36-4", "Artículo 36.4", "Motivación de la negativa empresarial a medidas propuestas por el Delegado."),
  source("prl-37-1", "Artículo 37.1", "Garantías representativas, uso del crédito horario y supuestos que son tiempo de trabajo efectivo sin imputación al crédito."),
  source("prl-37-2", "Artículo 37.2", "Medios y formación preventiva de los Delegados, actualización, tiempo de trabajo y coste."),
  source("prl-37-3", "Artículo 37.3", "Deber de sigilo profesional de los Delegados."),
  source("prl-37-4", "Artículo 37.4", "Remisión del régimen de garantías y sigilo para personal administrativo o estatutario."),
  source("prl-38-1", "Artículo 38.1", "Naturaleza paritaria y colegiada del Comité y función consultiva regular y periódica."),
  source("prl-38-2", "Artículo 38.2", "Umbral de constitución, composición y participación de asistentes con voz y sin voto."),
  source("prl-38-3", "Artículo 38.3", "Periodicidad, reunión a solicitud y posible Comité Intercentros."),
  source("prl-39-1-ab", "Artículo 39.1.a–b", "Participación en los planes y programas preventivos y promoción de iniciativas."),
  source("prl-39-2-ad", "Artículo 39.2.a–d", "Facultades del Comité respecto a situación preventiva, documentos, daños y memoria/programación del servicio preventivo."),
  source("prl-39-3", "Artículo 39.3", "Posibilidad de reuniones conjuntas o medidas coordinadas cuando varias empresas actúan en el mismo centro."),
  source("prl-40-1", "Artículo 40.1", "Recurso de trabajadores y representantes a la Inspección ante insuficiencia de las medidas o medios empresariales."),
  source("prl-40-2", "Artículo 40.2", "Comunicación de la visita inspectora, acompañamiento y observaciones; excepción si la comunicación perjudica la inspección."),
  source("prl-40-3", "Artículo 40.3", "Información a Delegados sobre resultados y medidas, y forma de informar al empresario que menciona el texto consolidado."),
  source("prl-40-4", "Artículo 40.4", "Consulta previa e información posterior a organizaciones sindicales y empresariales más representativas sobre planes de actuación inspectora."),
];

export const prlArt33To40Concepts: TheorySection["concepts"] = [
  {
    id: "prl-art33-consultation",
    title: "Artículo 33 · Consulta previa",
    claims: [
      claim("prl-33-consult-matters", "El empresario consulta con la debida antelación las decisiones sobre organización del trabajo y nuevas tecnologías que afecten a la seguridad; organización de la prevención; designación de responsables de emergencias; procedimientos de información y documentación; proyecto y organización de la formación; y cualquier otra acción con efectos sustanciales en la seguridad y salud.", ["prl-33-1-af"]),
      claim("prl-33-consult-reps", "Si la empresa tiene representantes de los trabajadores, las consultas enumeradas se realizan con ellos.", ["prl-33-2"]),
    ],
  },
  {
    id: "prl-art34-participation",
    title: "Artículo 34 · Participación y representación",
    claims: [
      claim("prl-34-right-threshold", "Toda persona trabajadora tiene derecho a participar en las cuestiones preventivas. En empresas o centros con seis o más trabajadores, la participación se canaliza mediante sus representantes y la representación especializada del capítulo.", ["prl-34-1"]),
      claim("prl-34-ordinary-reps", "Los Comités de Empresa, Delegados de Personal y representantes sindicales defienden los intereses preventivos en los términos de sus respectivas normas; sus competencias incluyen información, consulta y negociación, vigilancia y control, y acciones ante empresas y órganos competentes.", ["prl-34-2"]),
      claim("prl-34-public-sector", "En las Administraciones públicas, la participación se adapta a sus actividades, condiciones, estructura y peculiaridades de representación. La adaptación debe preservar las competencias, facultades y garantías legales y definir un ámbito adecuado; puede establecer ámbitos sectoriales o descentralizados según efectivos y centros.", ["prl-34-3-intro", "prl-34-3-ab"]),
      claim("prl-34-public-criteria", "En la Administración General del Estado, si existen varios órganos de representación se coordina su actuación. Como regla general se constituye un único Comité de Seguridad y Salud en el ámbito correspondiente, con Delegados de Prevención de personal laboral y administrativo/estatutario y representantes de la Administración en número no superior; pueden crearse comités en otros ámbitos si la actividad y el tipo o frecuencia de los riesgos lo aconsejan.", ["prl-34-3-cd"]),
    ],
  },
  {
    id: "prl-art35-delegates-scale",
    title: "Artículo 35 · Delegados de Prevención y escala",
    claims: [
      claim("prl-35-role", "Los Delegados de Prevención son representantes de los trabajadores con funciones específicas preventivas y se designan por y entre los representantes del personal, sin perjuicio de los sistemas alternativos previstos por la Ley.", ["prl-35-1", "prl-35-2", "prl-35-4"]),
      claim("prl-35-scale-small", "Hasta 30 trabajadores, el Delegado de Prevención es el Delegado de Personal. Entre 31 y 49 trabajadores hay un Delegado de Prevención elegido por y entre los Delegados de Personal.", ["prl-35-2"]),
      claim("prl-35-scale-large", "Escala del artículo 35.2: de 50 a 100 trabajadores, 2 Delegados; de 101 a 500, 3; de 501 a 1.000, 4; de 1.001 a 2.000, 5; de 2.001 a 3.000, 6; de 3.001 a 4.000, 7; y de 4.001 en adelante, 8.", ["prl-35-2"]),
      claim("prl-35-temporary-count", "Para calcular el número, el personal contratado por más de un año cuenta como plantilla fija. Los contratos de hasta un año se computan por los días trabajados durante el año anterior a la designación: cada 200 días trabajados o fracción cuenta como una persona más.", ["prl-35-3-ab"]),
      claim("prl-35-designation-alternatives", "La negociación colectiva puede establecer otro sistema de designación si reserva esa facultad a los representantes del personal o a los propios trabajadores. También puede atribuir a órganos específicos competencias generales para el conjunto de centros de trabajo incluidos en el convenio o acuerdo; en las Administraciones públicas se prevén sistemas alternativos y órganos específicos conforme a la remisión legal correspondiente.", ["prl-35-4"]),
    ],
  },
  {
    id: "prl-art36-delegate-functions",
    title: "Artículo 36 · Competencias y facultades de los delegados",
    claims: [
      claim("prl-36-competencies", "Los Delegados colaboran con la dirección, fomentan la cooperación de los trabajadores, son consultados antes de las decisiones sujetas a consulta preventiva y vigilan el cumplimiento preventivo. Si no hay Comité de Seguridad y Salud por no alcanzar el mínimo de plantilla, los Delegados ejercen las competencias que la Ley atribuye al Comité.", ["prl-36-1-ad"]),
      claim("prl-36-accompany-access", "Pueden acompañar a técnicos en evaluaciones y a Inspección en visitas, y formular observaciones; acceder a la información necesaria —respetando las limitaciones médicas y la confidencialidad—; conocer daños a la salud y visitar el lugar para aclararlos; y recibir información empresarial de los órganos preventivos y organismos competentes.", ["prl-36-2-ag"]),
      claim("prl-36-visits-proposals", "Pueden visitar zonas de trabajo y hablar con trabajadores durante la jornada sin alterar el proceso productivo, pedir medidas preventivas y proponerlas al empresario o al Comité, y proponer al órgano de representación el acuerdo de paralización por riesgo grave e inminente.", ["prl-36-2-ag"]),
      claim("prl-36-report-time", "Los informes sobre las consultas preventivas sujetas a informe deben emitirse en quince días o en el tiempo imprescindible para medidas contra riesgos inminentes. Si no se emiten en plazo, el empresario puede poner en práctica su decisión.", ["prl-36-3"]),
      claim("prl-36-rejection-reason", "El empresario debe motivar su decisión de no adoptar las medidas preventivas propuestas por un Delegado.", ["prl-36-4"]),
    ],
  },
  {
    id: "prl-art37-delegate-guarantees",
    title: "Artículo 37 · Garantías, formación y sigilo",
    claims: [
      claim("prl-37-time-guarantees", "Se aplican a los Delegados las garantías previstas para representantes en el Estatuto de los Trabajadores. El tiempo de sus funciones usa el crédito de horas retribuidas, pero las reuniones del Comité y otras convocadas por el empresario en prevención, así como las visitas de acompañamiento a técnicos e inspección y las visitas para conocer los daños, cuentan siempre como trabajo efectivo sin descontarse de ese crédito.", ["prl-37-1"]),
      claim("prl-37-training", "El empresario proporciona a los Delegados los medios y formación necesarios. La formación se adapta a la evolución de los riesgos, se repite si es necesario, cuenta como tiempo de trabajo y no genera coste para el Delegado.", ["prl-37-2"]),
      claim("prl-37-confidentiality", "Los Delegados deben guardar sigilo profesional sobre la información a la que accedan por su actuación en la empresa, con la remisión que el apartado hace al Estatuto de los Trabajadores.", ["prl-37-3"]),
      claim("prl-37-public-service-reference", "El artículo 37.4 remite, para las garantías y el sigilo del personal administrativo o estatutario, a las disposiciones de función pública que cita expresamente. Esta remisión debe cotejarse con la normativa de empleo público vigente antes de usarla como guía operativa.", ["prl-37-4"], "interpretative"),
    ],
  },
  {
    id: "prl-art38-committee",
    title: "Artículo 38 · Comité de Seguridad y Salud",
    claims: [
      claim("prl-38-establishment-composition", "El Comité es un órgano paritario y colegiado para consultar regularmente y de forma periódica la actuación preventiva de la empresa. Se constituye en toda empresa o centro con 50 o más trabajadores y lo integran los Delegados de Prevención y, en igual número, el empresario o sus representantes.", ["prl-38-1", "prl-38-2"]),
      claim("prl-38-attendees", "Los Delegados Sindicales y responsables técnicos preventivos que no integren el Comité pueden asistir con voz pero sin voto. En las mismas condiciones pueden participar trabajadores con cualificación o información relevante y técnicos externos, si lo solicita alguna representación del Comité.", ["prl-38-2"]),
      claim("prl-38-meetings", "El Comité se reúne trimestralmente y también si lo solicita cualquiera de sus representaciones; establece sus normas de funcionamiento. La empresa que cuente con varios centros de trabajo, cada uno dotado de Comité, puede acordar con sus trabajadores un Comité Intercentros y asignarle funciones mediante ese acuerdo.", ["prl-38-3"]),
    ],
  },
  {
    id: "prl-art39-committee-functions",
    title: "Artículo 39 · Competencias y facultades del Comité",
    claims: [
      claim("prl-39-competencies", "El Comité participa en elaborar, aplicar y evaluar planes y programas preventivos y promueve iniciativas para prevenir riesgos y mejorar condiciones. Antes de su puesta en práctica debate la modalidad preventiva, la gestión de entidades especializadas y proyectos sobre planificación, organización del trabajo, nuevas tecnologías, protección y formación.", ["prl-39-1-ab"]),
      claim("prl-39-powers", "Para ejercer sus competencias, puede conocer la situación preventiva mediante visitas; acceder a documentos e informes necesarios; conocer y analizar daños a la salud o integridad física para valorar causas y proponer medidas; y conocer e informar la memoria y programación anual de los servicios de prevención.", ["prl-39-2-ad"]),
      claim("prl-39-coordination", "Cuando varias empresas desarrollan actividades simultáneamente en un centro, pueden acordarse reuniones conjuntas de sus Comités o, si no existen, de los Delegados de Prevención y empresarios, además de otras medidas coordinadas.", ["prl-39-3"]),
    ],
  },
  {
    id: "prl-art40-inspection",
    title: "Artículo 40 · Colaboración con la Inspección de Trabajo",
    claims: [
      claim("prl-40-recourse", "Los trabajadores y sus representantes pueden acudir a la Inspección de Trabajo si consideran insuficientes las medidas adoptadas o los medios utilizados por el empresario para garantizar la seguridad y salud.", ["prl-40-1"]),
      claim("prl-40-inspection-visit", "En una visita inspectora para comprobar el cumplimiento preventivo, el Inspector comunica su presencia al empresario o a quien inspecciona, al Comité, al Delegado de Prevención o, si falta, a los representantes legales, para que puedan acompañarle y hacer observaciones, salvo que considere que dichas comunicaciones puedan perjudicar el éxito de sus funciones.", ["prl-40-2"]),
      claim("prl-40-results", "La Inspección informa a los Delegados de Prevención de los resultados de las visitas y de las medidas adoptadas. El artículo 40.3 menciona que informará al empresario mediante diligencia en el Libro de Visitas; la vigencia operativa de ese instrumento debe comprobarse por separado.", ["prl-40-3"], "interpretative"),
      claim("prl-40-plans", "Los sindicatos y organizaciones empresariales más representativos son consultados antes de elaborar los planes de actuación inspectora preventiva y reciben información sobre sus resultados; el artículo destaca los programas para empresas de menos de seis trabajadores.", ["prl-40-4"]),
    ],
  },
];

export const prlArt33To40Theory: TheorySection = {
  sources: prlArt33To40Sources,
  introduction: [],
  concepts: prlArt33To40Concepts,
  examples: [],
  reviewTakeaways: [
    claim("prl-33-40-takeaway-33-35", "Recupera sin mirar: ¿qué decisiones se consultan, desde qué umbral se canaliza la participación por representantes y cuál es la escala de Delegados de Prevención?", ["prl-33-1-af", "prl-33-2", "prl-34-1", "prl-35-2"], "didactic"),
    claim("prl-33-40-takeaway-36-37", "Recupera sin mirar: distingue competencias de los Delegados, facultades para ejercerlas, tiempo efectivo, crédito horario y deber de sigilo.", ["prl-36-1-ad", "prl-36-2-ag", "prl-37-1", "prl-37-3"], "didactic"),
    claim("prl-33-40-takeaway-38-39", "Recupera sin mirar: ¿cuándo es obligatorio el Comité, cómo se compone y qué puede hacer?", ["prl-38-1", "prl-38-2", "prl-39-1-ab", "prl-39-2-ad"], "didactic"),
    claim("prl-33-40-takeaway-40", "Recupera sin mirar: ¿quién puede acudir a la Inspección, quién puede acompañar su visita y qué excepción permite no comunicarla?", ["prl-40-1", "prl-40-2"], "didactic"),
  ],
};
