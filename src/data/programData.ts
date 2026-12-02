import type {
  Companion,
  EffortRoom,
  MacrocyclePhase,
  MasteryMilestone,
  MicroLearningModule,
  MotivationPair,
  ProgressionPattern,
  RankingEntry,
  SessionExercise,
  TechnicalPost,
} from '../types';

export const SAMPLE_MEAL_IMAGE_PATH = '/src/assets/images/healthy_protein_meal_1796204441714.jpg';
export const PULLUP_EVIDENCE_IMAGE_PATH = '/src/assets/images/calisthenics_pullup_evidence_1796204442393.jpg';
export const INICIO_SPORT_ILLUSTRATION_PATH =
  '/src/assets/images/inicio_sport_illustration_1796205629156.jpg';
export const INICIO_NUTRITION_ILLUSTRATION_PATH =
  '/src/assets/images/inicio_nutrition_illustration_1796205628671.jpg';

export const DEMO_DOMINADA_IMAGE_PATH = '/src/assets/images/demo_dominada_estricta_1796206101949.jpg';
export const DEMO_PSEUDO_PLANCHE_IMAGE_PATH = '/src/assets/images/demo_pseudo_planche_1796206103375.jpg';
export const DEMO_SHRIMP_SQUAT_IMAGE_PATH = '/src/assets/images/demo_shrimp_squat_1796206102833.jpg';
export const DEMO_FONDO_PARALELAS_IMAGE_PATH = '/src/assets/images/demo_fondo_paralelas_1796206104265.jpg';
export const DEMO_DRAGON_FLAG_IMAGE_PATH = '/src/assets/images/demo_dragon_flag_1796206103716.jpg';

export const MOTIVATION_PAIRS: MotivationPair[] = [
  {
    id: 'mot-1',
    theme: 'Fuerza que se disfruta',
    sportWhy: 'Nos movemos para sentirnos ágiles, fuertes y felices en cada reto.',
    nutritionWhy: 'Comemos bien para dar energía limpia a nuestros músculos y mente.',
    dailyChallenge: 'Disfruta cada repetición y llena tu plato de color.',
  },
  {
    id: 'mot-2',
    theme: 'Mejorar paso a paso',
    sportWhy: 'Entrenamos para ser un poco más capaces hoy que ayer, sin prisa.',
    nutritionWhy: 'Cada comida sana construye los ladrillos de tu fuerza diaria.',
    dailyChallenge: 'Sube la foto de tu plato y suma puntos saludables.',
  },
  {
    id: 'mot-3',
    theme: 'Energía para aprender',
    sportWhy: 'El deporte despierta el cuerpo y fortalece huesos y tendones.',
    nutritionWhy: 'Buena comida es mantener tu batería al máximo todo el día.',
    dailyChallenge: 'Respeta tus pausas y celebra cada pequeño avance.',
  },
  {
    id: 'mot-4',
    theme: 'Tu propio ritmo',
    sportWhy: 'Cada postura nueva nace de practicar con calma, equilibrio y constancia.',
    nutritionWhy: 'Frutas, proteínas y agua mantienen tu cuerpo en sintonía.',
    dailyChallenge: 'Escucha tu energía hoy y entrena con buena técnica.',
  },
  {
    id: 'mot-5',
    theme: 'Hábitos para la vida',
    sportWhy: 'Entrenar juntos multiplica la alegría y las ganas de superarse.',
    nutritionWhy: 'Alimentarse bien cuida tus defensas y acelera tu recuperación.',
    dailyChallenge: 'Anima a un compañero y registra una comida nutritiva.',
  },
  {
    id: 'mot-6',
    theme: 'Mente clara y ágil',
    sportWhy: 'Cada salto o dominada entrena tu fuerza y tu concentración.',
    nutritionWhy: 'Un plato equilibrado te da estabilidad y buen humor todo el día.',
    dailyChallenge: 'Controla tu movimiento lento y suma energía natural.',
  },
];

export const INITIAL_RANKING_ENTRIES: RankingEntry[] = [
  {
    id: 'rank-daniela',
    name: 'Daniela Ruiz',
    initials: 'DR',
    points: 148,
    mealsLogged: 7,
    streakDays: 9,
    highlightLabel: 'Equilibrio Constante',
  },
  {
    id: 'rank-mateo',
    name: 'Mateo Álvarez',
    initials: 'MA',
    points: 132,
    mealsLogged: 6,
    streakDays: 7,
    highlightLabel: 'Energía Activa',
  },
  {
    id: 'rank-carlos',
    name: 'Carlos Silva',
    initials: 'CS',
    points: 115,
    mealsLogged: 5,
    streakDays: 5,
    highlightLabel: 'Buen Impulso',
  },
  {
    id: 'rank-ana',
    name: 'Ana Morán',
    initials: 'AM',
    points: 94,
    mealsLogged: 4,
    streakDays: 4,
    highlightLabel: 'En Crecimiento',
  },
];

export const INITIAL_PROGRESSION_PATTERNS: Record<string, ProgressionPattern> = {
  empuje: {
    id: 'empuje',
    label: 'Empuje',
    treeTitle: 'Empuje Horizontal (Pecho y Brazos)',
    autonomyLabel: 'Control 4/5',
    description:
      'Primero fortalecemos tus hombros y muñecas con buena postura antes de inclinar más peso hacia adelante.',
    demoImageUrl: DEMO_PSEUDO_PLANCHE_IMAGE_PATH,
    executionSteps: [
      '1. Lleva los hombros adelante',
      '2. Baja lento en 3 segundos',
      '3. Empuja firme separando omóplatos',
    ],
    levels: [
      {
        level: 1,
        name: 'Flexión Inclinada en Barra',
        targetLabel: '3 x 15',
        status: 'completed',
        criteria: [
          {
            id: 'emp-1-1',
            title: 'Alineación pélvica neutra',
            detail: 'Glúteos y abdomen bloqueados sin hiperextensión lumbar.',
          },
          {
            id: 'emp-1-2',
            title: 'Codos a 45 grados',
            detail: 'Evitar abducción excesiva de hombros durante el descenso.',
          },
          {
            id: 'emp-1-3',
            title: 'Contacto escapular completo',
            detail: 'Pecho toca la barra con pausa isométrica de 1 segundo.',
          },
        ],
      },
      {
        level: 2,
        name: 'Flexión Estricta en Suelo',
        targetLabel: '3 x 12',
        status: 'completed',
        criteria: [
          {
            id: 'emp-2-1',
            title: 'Protracción escapular arriba',
            detail: 'Empuje final separando escápulas al máximo en cada repetición.',
          },
          {
            id: 'emp-2-2',
            title: 'Rango completo hasta rozar suelo',
            detail: 'Esternón desciende a 2 cm del suelo sin perder tensión.',
          },
          {
            id: 'emp-2-3',
            title: 'Tempo excéntrico 2-1-1',
            detail: 'Control deliberado en bajada sin rebote elástico.',
          },
        ],
      },
      {
        level: 3,
        name: 'Flexión Diamante Controlada',
        targetLabel: '3 x 10',
        status: 'completed',
        criteria: [
          {
            id: 'emp-3-1',
            title: 'Estabilidad radial de muñeca',
            detail: 'Carga repartida de forma uniforme entre palma y dedos.',
          },
          {
            id: 'emp-3-2',
            title: 'Codos pegados al torso',
            detail: 'Enfoque mecánico en tríceps y haz clavicular del pectoral.',
          },
          {
            id: 'emp-3-3',
            title: 'Cero colapso cervical',
            detail: 'Mirada neutra al suelo manteniendo columna alineada.',
          },
        ],
      },
      {
        level: 4,
        name: 'Flexión Pseudo-Planche',
        targetLabel: 'En Progreso',
        status: 'active',
        criteria: [
          {
            id: 'emp-4-1',
            title: 'Inclinación anterior constante (20cm)',
            detail: 'Hombros proyectados por delante de las muñecas durante todo el recorrido.',
          },
          {
            id: 'emp-4-2',
            title: 'Bloqueo de codos y protracción',
            detail: 'Extensión completa arriba manteniendo depresión escapular.',
          },
          {
            id: 'emp-4-3',
            title: 'Tempo estricto 3-1-3',
            detail: '3s descenso controlado, 1s pausa abajo, 3s ascenso continuo.',
          },
        ],
      },
      {
        level: 5,
        name: 'Tuck Planche Push-Up',
        targetLabel: 'Bloqueado',
        status: 'locked',
        criteria: [
          {
            id: 'emp-5-1',
            title: 'Suspensión pélvica limpia',
            detail: 'Pies despegan del suelo mediante empuje escapular puro.',
          },
          {
            id: 'emp-5-2',
            title: 'Estabilidad del bíceps distal',
            detail: 'Tendón adaptado a carga en supinación/rotación externa.',
          },
          {
            id: 'emp-5-3',
            title: '3 repeticiones de rango completo',
            detail: 'Sin pérdida de altura de cadera entre fases.',
          },
        ],
      },
    ],
  },
  tiron: {
    id: 'tiron',
    label: 'Tirón',
    treeTitle: 'Tirón Vertical (Espalda y Brazos)',
    autonomyLabel: 'Control 4/5',
    description:
      'Aprendemos a colgarnos y subir con fuerza limpia desde la espalda antes de intentar trucos más avanzados.',
    demoImageUrl: DEMO_DOMINADA_IMAGE_PATH,
    executionSteps: [
      '1. Baja los hombros al colgarte',
      '2. Sube el pecho hacia la barra',
      '3. Baja lento sin dejarte caer',
    ],
    levels: [
      {
        level: 1,
        name: 'Dead Hang (Colgarse)',
        targetLabel: '45s Target',
        status: 'completed',
        criteria: [
          {
            id: 'tir-1-1',
            title: 'Agarre prono completo',
            detail: 'Pulgar rodeando la barra con antebrazos estables.',
          },
          {
            id: 'tir-1-2',
            title: 'Descompresión torácica controlada',
            detail: 'Hombros relajados sin pinzamiento subacromial.',
          },
          {
            id: 'tir-1-3',
            title: 'Respiración diafragmática continua',
            detail: 'Mantener 45 segundos sin balanceo lateral.',
          },
        ],
      },
      {
        level: 2,
        name: 'Scapular Pull',
        targetLabel: '3 x 10',
        status: 'completed',
        criteria: [
          {
            id: 'tir-2-1',
            title: 'Codos totalmente bloqueados',
            detail: 'El movimiento ocurre exclusivamente en la cintura escapular.',
          },
          {
            id: 'tir-2-2',
            title: 'Depresión y retracción marcada',
            detail: 'Alejar hombros de las orejas manteniendo 2s arriba.',
          },
          {
            id: 'tir-2-3',
            title: 'Tensión Hollow en piernas',
            detail: 'Pies juntos ligeramente por delante del plano vertical.',
          },
        ],
      },
      {
        level: 3,
        name: 'Dominada Negativa',
        targetLabel: '3 x 5 (5s exc)',
        status: 'completed',
        criteria: [
          {
            id: 'tir-3-1',
            title: 'Inicio con pecho a la barra',
            detail: 'Subida asistida sin salto brusco para alinear escápulas.',
          },
          {
            id: 'tir-3-2',
            title: 'Descenso uniforme de 5 segundos',
            detail: 'Sin acelerar en el tramo final de extensión.',
          },
          {
            id: 'tir-3-3',
            title: 'Extensión completa sin soltar tensión',
            detail: 'Finalizar cada rep en cuelgue activo antes de bajar.',
          },
        ],
      },
      {
        level: 4,
        name: 'Dominada Estricta / Banda',
        targetLabel: 'En Progreso',
        status: 'active',
        criteria: [
          {
            id: 'tir-4-1',
            title: 'Rango de movimiento completo',
            detail: 'Bloqueo total de codos abajo, barbilla claramente sobre la barra arriba.',
          },
          {
            id: 'tir-4-2',
            title: 'Ausencia de balanceo (Strict)',
            detail: 'Cero inercia de cadera (Kipping prohibido en este nivel).',
          },
          {
            id: 'tir-4-3',
            title: 'Tiempo bajo tensión (TUT)',
            detail: 'Fase concéntrica explosiva, excéntrica controlada de 2 segundos.',
          },
        ],
      },
      {
        level: 5,
        name: 'Muscle-Up',
        targetLabel: 'Bloqueado',
        status: 'locked',
        criteria: [
          {
            id: 'tir-5-1',
            title: 'Tirón explosivo al esternón',
            detail: 'Trayectoria en C manteniendo agarre falso o transición rápida.',
          },
          {
            id: 'tir-5-2',
            title: 'Transición simétrica de muñecas',
            detail: 'Sin rotación unilateral de hombros ni apoyo de codos.',
          },
          {
            id: 'tir-5-3',
            title: 'Empuje final en barra recta',
            detail: 'Bloqueo completo de tríceps sobre la barra con control.',
          },
        ],
      },
    ],
  },
  sentadilla: {
    id: 'sentadilla',
    label: 'Sentadilla',
    treeTitle: 'Sentadilla y Fuerza en Piernas',
    autonomyLabel: 'Control 4/5',
    description:
      'Cuidamos la movilidad del tobillo y el equilibrio de la rodilla para lograr fuerza en una sola pierna.',
    demoImageUrl: DEMO_SHRIMP_SQUAT_IMAGE_PATH,
    executionSteps: [
      '1. Apoya firme todo el pie',
      '2. Baja suave controlando la rodilla',
      '3. Empuja estable sin meter rodilla adentro',
    ],
    levels: [
      {
        level: 1,
        name: 'Sentadilla Profunda Asistida',
        targetLabel: '3 x 15',
        status: 'completed',
        criteria: [
          {
            id: 'sen-1-1',
            title: 'Talones apoyados al 100%',
            detail: 'Dorsiflexión de tobillo estable sin colapso del arco plantar.',
          },
          {
            id: 'sen-1-2',
            title: 'Profundidad bajo paralelo',
            detail: 'Pliegue de cadera desciende por debajo de la rótula.',
          },
          {
            id: 'sen-1-3',
            title: 'Rodillas alineadas con segundo dedo',
            detail: 'Cero valgo dinámico en la fase concéntrica.',
          },
        ],
      },
      {
        level: 2,
        name: 'Sentadilla Tempo 3-2-1',
        targetLabel: '3 x 12',
        status: 'completed',
        criteria: [
          {
            id: 'sen-2-1',
            title: 'Pausa isométrica de 2s abajo',
            detail: 'Eliminar rebote en el punto de máxima flexión.',
          },
          {
            id: 'sen-2-2',
            title: 'Torso erguido y braceo anterior',
            detail: 'Control torácico sin redondeo lumbar excesivo.',
          },
          {
            id: 'sen-2-3',
            title: 'Ascenso simétrico',
            detail: 'Cadera y hombros suben al mismo ritmo.',
          },
        ],
      },
      {
        level: 3,
        name: 'Sentadilla Búlgara Estricta',
        targetLabel: '3 x 10 / pierna',
        status: 'completed',
        criteria: [
          {
            id: 'sen-3-1',
            title: '85% de carga en pierna delantera',
            detail: 'La pierna trasera actúa únicamente como estabilizador.',
          },
          {
            id: 'sen-3-2',
            title: 'Rodilla trasera roza el suelo',
            detail: 'Rango completo con control de 2s en descenso.',
          },
          {
            id: 'sen-3-3',
            title: 'Pelvis nivelada horizontalmente',
            detail: 'Sin rotación lateral de cadera durante el empuje.',
          },
        ],
      },
      {
        level: 4,
        name: 'Shrimp Squat (Camarón)',
        targetLabel: 'En Progreso',
        status: 'active',
        criteria: [
          {
            id: 'sen-4-1',
            title: 'Toque suave de rodilla trasera',
            detail: 'Empeine sujeto sin golpear el suelo al descender.',
          },
          {
            id: 'sen-4-2',
            title: 'Estabilidad de tobillo unilateral',
            detail: 'Pie de apoyo completamente anclado al suelo.',
          },
          {
            id: 'sen-4-3',
            title: '6 repeticiones por lado RIR 2',
            detail: 'Simetría bilateral inferior al 10% de diferencia.',
          },
        ],
      },
      {
        level: 5,
        name: 'Pistol Squat Estricta',
        targetLabel: 'Bloqueado',
        status: 'locked',
        criteria: [
          {
            id: 'sen-5-1',
            title: 'Pierna libre extendida paralela',
            detail: 'Talón libre nunca toca el suelo durante todo el rango.',
          },
          {
            id: 'sen-5-2',
            title: 'Pausa de 1s en fondo completo',
            detail: 'Control total en máxima flexión de rodilla.',
          },
          {
            id: 'sen-5-3',
            title: 'Subida limpia sin impulso',
            detail: 'Sin balanceo de brazos ni talón elevado.',
          },
        ],
      },
    ],
  },
  fondo: {
    id: 'fondo',
    label: 'Fondo',
    treeTitle: 'Fondo en Paralelas (Brazos y Hombros)',
    autonomyLabel: 'Control 4/5',
    description:
      'Mantener los hombros abajo y lejos de las orejas protege tus articulaciones mientras ganas fuerza en paralelas.',
    demoImageUrl: DEMO_FONDO_PARALELAS_IMAGE_PATH,
    executionSteps: [
      '1. Empuja hombros hacia abajo',
      '2. Baja con codos hacia atrás',
      '3. Pausa 1s y sube firme',
    ],
    levels: [
      {
        level: 1,
        name: 'Soporte en Paralelas',
        targetLabel: '3 x 40s',
        status: 'completed',
        criteria: [
          {
            id: 'fon-1-1',
            title: 'Bloqueo completo de codos',
            detail: 'Tríceps activos manteniendo articulación estable.',
          },
          {
            id: 'fon-1-2',
            title: 'Depresión escapular máxima',
            detail: 'Cuello largo y hombros empujados hacia abajo.',
          },
          {
            id: 'fon-1-3',
            title: 'Cuerpo en línea Hollow',
            detail: 'Sin flexión lumbar ni piernas cruzadas atrás.',
          },
        ],
      },
      {
        level: 2,
        name: 'Fondo Excéntrico 4s',
        targetLabel: '3 x 6',
        status: 'completed',
        criteria: [
          {
            id: 'fon-2-1',
            title: 'Descenso hasta 90° en codo',
            detail: 'Hombro alineado por debajo de la línea de codo con control.',
          },
          {
            id: 'fon-2-2',
            title: 'Codos hacia atrás, no abiertos',
            detail: 'Antebrazos perpendiculares a las paralelas.',
          },
          {
            id: 'fon-2-3',
            title: 'Control continuo de 4 segundos',
            detail: 'Sin caída brusca en los últimos 20 grados.',
          },
        ],
      },
      {
        level: 3,
        name: 'Fondo Estricto 90°',
        targetLabel: '3 x 10',
        status: 'completed',
        criteria: [
          {
            id: 'fon-3-1',
            title: 'Ruptura de paralelo controlada',
            detail: 'Ángulo mínimo de 90° en flexión humeral.',
          },
          {
            id: 'fon-3-2',
            title: 'Sin patada de rodillas',
            detail: 'Tobillos quietos durante todo el ascenso.',
          },
          {
            id: 'fon-3-3',
            title: 'Re-bloqueo en soporte superior',
            detail: 'Cada repetición termina en depresión escapular limpia.',
          },
        ],
      },
      {
        level: 4,
        name: 'Fondo Profundo L-Sit / Lastre',
        targetLabel: 'En Progreso',
        status: 'active',
        criteria: [
          {
            id: 'fon-4-1',
            title: 'Profundidad hombro-mano estable',
            detail: 'Movilidad torácica y pectoral sin antepulsión humeral.',
          },
          {
            id: 'fon-4-2',
            title: 'Pausa isométrica de 1s abajo',
            detail: 'Eliminación completa del reflejo miotático.',
          },
          {
            id: 'fon-4-3',
            title: 'Tempo 3-1-2 en 8 repeticiones',
            detail: 'Control excéntrico y estabilidad del core en L o neutro.',
          },
        ],
      },
      {
        level: 5,
        name: 'Ring Dip RTO (Anillas)',
        targetLabel: 'Bloqueado',
        status: 'locked',
        criteria: [
          {
            id: 'fon-5-1',
            title: 'Rotación externa (RTO) arriba',
            detail: 'Palmas giradas hacia adelante en el bloqueo superior.',
          },
          {
            id: 'fon-5-2',
            title: 'Anillas pegadas al torso',
            detail: 'Cero temblor o separación lateral incontrolada.',
          },
          {
            id: 'fon-5-3',
            title: '6 repeticiones con rango total',
            detail: 'Bíceps roza la anilla en el punto inferior.',
          },
        ],
      },
    ],
  },
  core: {
    id: 'core',
    label: 'Core',
    treeTitle: 'Abdomen y Control del Centro',
    autonomyLabel: 'Control 4/5',
    description:
      'Un abdomen firme mantiene la espalda protegida y conecta la fuerza de brazos y piernas como un solo bloque.',
    demoImageUrl: DEMO_DRAGON_FLAG_IMAGE_PATH,
    executionSteps: [
      '1. Aprieta abdomen y glúteos',
      '2. Mantén el cuerpo recto como tabla',
      '3. Baja frenando sin arquear espalda',
    ],
    levels: [
      {
        level: 1,
        name: 'Hollow Body Tuck',
        targetLabel: '3 x 40s',
        status: 'completed',
        criteria: [
          {
            id: 'cor-1-1',
            title: 'Zona lumbar pegada al suelo',
            detail: 'Cero espacio entre vértebras lumbares y colchoneta.',
          },
          {
            id: 'cor-1-2',
            title: 'Escápulas despegadas',
            detail: 'Flexión torácica alta sostenida sin tensión cervical.',
          },
          {
            id: 'cor-1-3',
            title: 'Respiración corta controlada',
            detail: 'Mantener presión intraabdominal sin contener el aire.',
          },
        ],
      },
      {
        level: 2,
        name: 'Hollow Body Completo',
        targetLabel: '3 x 35s',
        status: 'completed',
        criteria: [
          {
            id: 'cor-2-1',
            title: 'Brazos tras las orejas',
            detail: 'Palanca superior completa con codos bloqueados.',
          },
          {
            id: 'cor-2-2',
            title: 'Piernas juntas a 15 cm del suelo',
            detail: 'Punta de pies en flexión plantar y cuádriceps activos.',
          },
          {
            id: 'cor-2-3',
            title: 'Sin arqueo lumbar en fatiga',
            detail: 'Detener serie antes de perder retroversión pélvica.',
          },
        ],
      },
      {
        level: 3,
        name: 'L-Sit en Paralelas',
        targetLabel: '3 x 20s',
        status: 'completed',
        criteria: [
          {
            id: 'cor-3-1',
            title: 'Ángulo de 90° cadera-tronco',
            detail: 'Rodillas totalmente extendidas paralelas al suelo.',
          },
          {
            id: 'cor-3-2',
            title: 'Depresión escapular constante',
            detail: 'Hombros alejados de las orejas durante los 20s.',
          },
          {
            id: 'cor-3-3',
            title: 'Cadera alineada o adelantada',
            detail: 'Evitar empujar glúteos excesivamente hacia atrás.',
          },
        ],
      },
      {
        level: 4,
        name: 'Dragon Flag Negativa',
        targetLabel: 'En Progreso',
        status: 'active',
        criteria: [
          {
            id: 'cor-4-1',
            title: 'Cuerpo recto como tabla',
            detail: 'El movimiento pivota exclusivamente en los hombros.',
          },
          {
            id: 'cor-4-2',
            title: 'Sin flexión de cadera',
            detail: 'Ángulo tronco-piernas completamente abierto a 180°.',
          },
          {
            id: 'cor-4-3',
            title: 'Descenso controlado de 5s',
            detail: 'Frenado continuo hasta tocar suavemente el banco.',
          },
        ],
      },
      {
        level: 5,
        name: 'Front Lever Tuck',
        targetLabel: 'Bloqueado',
        status: 'locked',
        criteria: [
          {
            id: 'cor-5-1',
            title: 'Espalda paralela al suelo',
            detail: 'Codos bloqueados y retracción escapular activa.',
          },
          {
            id: 'cor-5-2',
            title: '30 segundos acumulados limpios',
            detail: 'En series de 10-15s sin caída de cadera.',
          },
          {
            id: 'cor-5-3',
            title: 'Tensión dorsal continua',
            detail: 'Sin dolor en cabeza larga del tríceps.',
          },
        ],
      },
    ],
  },
};

export const INITIAL_SESSION_EXERCISES: SessionExercise[] = [
  {
    id: 'ex-1',
    order: 1,
    pattern: 'Tirón Vertical',
    name: 'Dominadas Estrictas Pronadas',
    levelLabel: 'Nivel 4',
    leverage: 'Sin Banda · Agarre Normal',
    fallbackLevelLabel: 'Nivel 3',
    fallbackName: 'Dominada Bajando Lento (5s)',
    tempo: '2-1-2',
    tempoPhases: [2, 1, 2],
    targetReps: 6,
    biomechanicalCue:
      'Empieza bajando los hombros lejos de las orejas antes de doblar los codos. Mantén las piernas firmes sin balancearte.',
    demoImageUrl: DEMO_DOMINADA_IMAGE_PATH,
    executionSteps: [
      '1. Cuelga firme con hombros abajo',
      '2. Sube el pecho hacia la barra sin impulso',
      '3. Baja en 2s hasta estirar brazos',
    ],
    sets: [
      { setNumber: 1, reps: 6, rir: 2, note: 'Guardaste 2 reps · Muy limpia', status: 'done' },
      { setNumber: 2, reps: 6, rir: 2, note: 'Guardaste 2 reps · Buen control', status: 'done' },
      { setNumber: 3, reps: 6, rir: 2, note: 'Pendiente', status: 'active' },
      { setNumber: 4, reps: 6, rir: 2, note: 'Pendiente', status: 'pending' },
    ],
  },
  {
    id: 'ex-2',
    order: 2,
    pattern: 'Empuje Horizontal',
    name: 'Flexión Pseudo-Planche',
    levelLabel: 'Nivel 4',
    leverage: 'Inclinación: 20cm adelante',
    fallbackLevelLabel: 'Nivel 3',
    fallbackName: 'Flexión Completa (Nivel 3)',
    tempo: '3-1-3',
    tempoPhases: [3, 1, 3],
    targetReps: 8,
    biomechanicalCue:
      'Inclina los hombros un poco por delante de tus manos antes de bajar. Al subir, estira bien los codos empujando el suelo.',
    demoImageUrl: DEMO_PSEUDO_PLANCHE_IMAGE_PATH,
    executionSteps: [
      '1. Lleva hombros 20cm adelante',
      '2. Baja lento en 3s con codos cerca del cuerpo',
      '3. Pausa 1s y sube empujando firme',
    ],
    fatigueAlert: true,
    sets: [
      { setNumber: 1, reps: 8, rir: 2, note: 'Guardaste 2 reps · Buena postura', status: 'done' },
      { setNumber: 2, reps: 7, rir: 1, note: 'Guardaste 1 rep · Algo de cansancio', status: 'done' },
      { setNumber: 3, reps: 7, rir: 1, note: 'En ejecución', status: 'active' },
      { setNumber: 4, reps: 8, rir: 2, note: 'Pendiente (8 Reps · Guardar 2)', status: 'pending' },
    ],
  },
  {
    id: 'ex-3',
    order: 3,
    pattern: 'Fuerza en Piernas',
    name: 'Sentadilla Shrimp Asistida',
    levelLabel: 'Nivel 4',
    leverage: 'Una Pierna · Peso Corporal',
    fallbackLevelLabel: 'Nivel 3',
    fallbackName: 'Sentadilla Búlgara Controlada',
    tempo: '3-1-2',
    tempoPhases: [3, 1, 2],
    targetReps: 8,
    biomechanicalCue:
      'Mantén el talón delantero bien apoyado en el suelo y cuida que la rodilla apunte hacia adelante sin irse hacia adentro.',
    demoImageUrl: DEMO_SHRIMP_SQUAT_IMAGE_PATH,
    executionSteps: [
      '1. Sujeta el pie trasero con equilibrio',
      '2. Baja en 3s hasta rozar suave con la rodilla',
      '3. Sube empujando con todo el pie',
    ],
    sets: [
      { setNumber: 1, reps: 8, rir: 2, note: 'Pendiente', status: 'active' },
      { setNumber: 2, reps: 8, rir: 2, note: 'Pendiente', status: 'pending' },
      { setNumber: 3, reps: 8, rir: 2, note: 'Pendiente', status: 'pending' },
    ],
  },
  {
    id: 'ex-4',
    order: 4,
    pattern: 'Empuje Vertical',
    name: 'Fondo Profundo en Paralelas',
    levelLabel: 'Nivel 4',
    leverage: 'Pausa 1s Abajo',
    fallbackLevelLabel: 'Nivel 3',
    fallbackName: 'Fondo Estricto 90°',
    tempo: '3-1-2',
    tempoPhases: [3, 1, 2],
    targetReps: 8,
    biomechanicalCue:
      'Baja manteniendo los antebrazos firmes y los hombros alejados de las orejas (sin encoger el cuello).',
    demoImageUrl: DEMO_FONDO_PARALELAS_IMAGE_PATH,
    executionSteps: [
      '1. Empieza con brazos estirados y hombros abajo',
      '2. Baja en 3s doblando los codos atrás',
      '3. Pausa 1s y sube firme sin patear',
    ],
    sets: [
      { setNumber: 1, reps: 8, rir: 2, note: 'Pendiente', status: 'active' },
      { setNumber: 2, reps: 8, rir: 2, note: 'Pendiente', status: 'pending' },
      { setNumber: 3, reps: 8, rir: 2, note: 'Pendiente', status: 'pending' },
    ],
  },
  {
    id: 'ex-5',
    order: 5,
    pattern: 'Abdomen y Centro',
    name: 'Pallof Press & Dragon Flag Neg.',
    levelLabel: 'Nivel 4',
    leverage: 'Cuerpo Recto',
    fallbackLevelLabel: 'Nivel 3',
    fallbackName: 'L-Sit en Paralelas',
    tempo: '5-1-1',
    tempoPhases: [5, 1, 1],
    targetReps: 6,
    biomechanicalCue:
      'Aprieta el abdomen y los glúteos desde el inicio de la bajada para mantener la espalda recta. Para si sientes que la espalda baja se arquea.',
    demoImageUrl: DEMO_DRAGON_FLAG_IMAGE_PATH,
    executionSteps: [
      '1. Alinea hombros, cadera y tobillos',
      '2. Baja lento en 5s con abdomen duro',
      '3. Detente antes de arquear la espalda',
    ],
    sets: [
      { setNumber: 1, reps: 6, rir: 2, note: 'Pendiente', status: 'active' },
      { setNumber: 2, reps: 6, rir: 2, note: 'Pendiente', status: 'pending' },
      { setNumber: 3, reps: 6, rir: 2, note: 'Pendiente', status: 'pending' },
    ],
  },
];

export const MICRO_LEARNING_MODULES: MicroLearningModule[] = [
  {
    id: 'card-1',
    category: 'Cuidado Articular',
    title: 'Cómo Cuidar tus Tendones y Articulaciones',
    icon: 'biotech',
    body: 'Los músculos ganan fuerza más rápido que los tendones (las cuerdas que unen músculo y hueso). Por eso, hacer movimientos lentos y sostener pausas fortalece tus codos, hombros y rodillas de forma segura y sin dolores.',
    application:
      'Consejo práctico: Baja lento contando 2 o 3 segundos en cada repetición para darle fuerza a tus articulaciones.',
  },
  {
    id: 'card-2',
    category: 'Método Inteligente',
    title: 'Por qué Cambiar el Ritmo Funciona Mejor',
    icon: 'trending_up',
    body: 'En lugar de hacer siempre lo mismo, alternamos días de fuerza, días de técnica suave y días de más repeticiones. Así tu cuerpo no se aburre, evita estancarse y mejora cada semana con menos cansancio.',
    application:
      'Consejo práctico: Es normal que algunos días te sientas más fuerte y otros busques más precisión y control.',
  },
  {
    id: 'card-3',
    category: 'Descanso y Energía',
    title: 'Sueño Profundo y Recuperación del Cuerpo',
    icon: 'bedtime',
    body: 'El cuerpo crece y se repara cuando duermes, no mientras entrenas. Durante el sueño profundo se recarga tu energía física y mental. Si duermes poco, tu recuperación cardíaca (HRV) baja y conviene entrenar más suave.',
    application:
      'Consejo práctico: Si te despiertas muy cansado o tu HRV baja 3 mañanas seguidas, reduce un poco tus series ese día.',
  },
];

export const FREQUENCY_EXPLANATIONS: Record<3 | 4 | 5, { title: string; desc: string }> = {
  3: {
    title: 'Ritmo Suave: 3 Días por Semana',
    desc: 'Ideal si tienes muchas tareas, colegio o trabajo. Te da un día completo de descanso entre cada sesión para volver con toda la energía.',
  },
  4: {
    title: 'Ritmo Equilibrado: 4 Días por Semana',
    desc: 'El punto ideal para casi todos: entrenas con constancia y dejas tiempo suficiente para que tus músculos y articulaciones se recuperen bien.',
  },
  5: {
    title: 'Ritmo Activo: 5 Días por Semana',
    desc: 'Pensado para quienes duermen bien, tienen buena energía diaria y quieren repartir los ejercicios en sesiones cortas y variadas.',
  },
};

export const MACROCYCLE_PHASES: MacrocyclePhase[] = [
  {
    id: 'phase-1',
    badge: 'Etapa 1: Base',
    weeks: 'Semanas 1 - 4',
    title: 'Resistencia y Adaptación de Músculos',
    description:
      'Preparamos tu cuerpo con movimientos controlados y buenas pausas para que los músculos reciban mejor energía y las articulaciones se vuelvan más firmes.',
    isCurrent: true,
  },
  {
    id: 'phase-2',
    badge: 'Etapa 2: Fuerza',
    weeks: 'Semanas 5 - 8',
    title: 'Más Fuerza y Mejor Coordinación',
    description:
      'Tu cuerpo ya conoce la postura correcta. Ahora practicamos versiones un poco más retadoras para ganar fuerza real con movimientos limpios.',
    isCurrent: false,
  },
  {
    id: 'phase-3',
    badge: 'Etapa 3: Mejor Versión',
    weeks: 'Semanas 9 - 10',
    title: 'Descarga de Cansancio y Máxima Energía',
    description:
      'Bajamos un poco la cantidad de series para quitar el cansancio acumulado y que puedas mostrar tu mejor nivel con agilidad y confianza.',
    isCurrent: false,
  },
];

export const INITIAL_EFFORT_ROOMS: EffortRoom[] = [
  {
    id: 'room-1',
    block: 'Grupo: Fuerza Paso a Paso',
    title: 'Ruta hacia la Primera Dominada Estricta',
    description:
      'Compartimos descansos de 3 minutos y nos ayudamos a mantener los hombros abajo y buena postura al subir.',
    participants: 4,
    capacity: 6,
    joined: false,
    leaderName: 'Mateo Álvarez',
    leaderInitials: 'MA',
    leaderStatus: 'Serie 3/5 • Esfuerzo 8/10',
    remainingSeconds: 120,
    avatars: ['T', 'L', 'K'],
  },
  {
    id: 'room-2',
    block: 'Grupo: Equilibrio y Control',
    title: 'Práctica de Abdomen y Barra (Front Lever)',
    description: 'Control de hombros abajo y brazos rectos sosteniendo la postura con calma.',
    participants: 2,
    capacity: 4,
    joined: false,
    avatars: ['D', 'R'],
  },
];

export const INITIAL_TECHNICAL_POSTS: TechnicalPost[] = [
  {
    id: 'post-1',
    author: 'Daniela Ruiz',
    initials: 'DR',
    verifiedTime: 'Revisado por el equipo hace 24 min',
    badge: 'Postura Verificada',
    imageUrl: PULLUP_EVIDENCE_IMAGE_PATH,
    metrics: ['Brazos estirados: 180°', 'Bajada lenta: 3.2s'],
    caption:
      'Primer ciclo completado sin banda elástica. Hombros firmes y cuerpo estable durante toda la subida y bajada.',
    validationsCount: 14,
    validatedByMe: false,
    feedbacks: [
      {
        id: 'fb-1',
        author: 'Mateo Álvarez',
        text: 'Excelente arranque manteniendo los hombros abajo y el cuello relajado arriba.',
        timeAgo: 'hace 18 min',
      },
      {
        id: 'fb-2',
        author: 'Carlos Silva',
        text: 'Muy bien estirados los brazos abajo en cada repetición, incluso en las últimas.',
        timeAgo: 'hace 11 min',
      },
      {
        id: 'fb-3',
        author: 'Ana Morán',
        text: 'Se nota el control bajando en 3 segundos sin balancear las piernas.',
        timeAgo: 'hace 6 min',
      },
    ],
  },
];

export const INITIAL_COMPANIONS: Companion[] = [
  {
    id: 'comp-1',
    name: 'Carlos Silva',
    initials: 'CS',
    status: 'Misma rutina • Descanso actual (45s)',
    accentBg: 'primary',
  },
  {
    id: 'comp-2',
    name: 'Ana Morán',
    initials: 'AM',
    status: 'Misma rutina • Entrenando ahora',
    accentBg: 'secondary',
  },
];

export const INITIAL_MASTERY_MILESTONES: MasteryMilestone[] = [
  {
    id: 'ms-1',
    title: 'Dominada Estricta Pronada',
    patternTag: 'Tirón',
    summary: '25 reps • Sin balanceo • Pausa supina',
    detail: 'Consolidado el 12 Oct • Rango Completo',
    status: 'consolidated',
    tone: 'emerald',
    icon: 'fitness_center',
  },
  {
    id: 'ms-2',
    title: 'Flexión Pseudo-Planche',
    patternTag: 'Empuje',
    summary: 'Lean avanzado • 15 reps limpias',
    detail: 'Consolidado el 02 Nov • Protracción escapular',
    status: 'consolidated',
    tone: 'cyan',
    icon: 'accessibility_new',
  },
  {
    id: 'ms-3',
    title: 'Front Lever Tuck',
    patternTag: 'Core / Tirón',
    summary: 'Progreso actual: 18s / 30s objetivo',
    detail: 'En consolidación técnica',
    status: 'in_progress',
    progressPct: 60,
    tone: 'neutral',
    icon: 'lock',
  },
];
