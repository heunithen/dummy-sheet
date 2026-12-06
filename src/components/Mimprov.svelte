<script lang="ts">
  import { onMount } from 'svelte';
  import OBR from '@owlbear-rodeo/sdk';
  import { PartyStore, currentPlayerId, isGM } from '../services/OBRHelper';
  import { getNameOptions, getSurnameOptions } from '../data/name-library';
  import { getConceptOptions } from '../data/concept-library';
  import { APPEARANCE_AGES, getRandomAppearance, type AppearanceAge, type AppearanceGender } from '../data/appearance-library';
  import { GM_NPC_GENRES, getRandomGmNpcPersonality, type GmNpcGenre } from '../data/gm-npc-library';
  import { getRandomGmNpcName, type GmNpcNameGender } from '../data/gm-npc-name-library';
  import PlayerCharacterSheet from './PlayerCharacterSheet.svelte';
  import CityMap from './CityMap.svelte';

  const DATA_KEY = 'com.heunithen.dummysheet-mimprov/sheet';
  const CITY_MAP_KEY = 'com.heunithen.dummysheet-mimprov/city-map';
  const STATE_KEY = 'com.heunithen.dummysheet-mimprov/player-states';
  const STATE_SYNC_CHANNEL = 'com.heunithen.dummysheet-mimprov/state-sync';
  const CONFLICT_SYNC_CHANNEL = 'com.heunithen.dummysheet-mimprov/conflict-sync';
  const CONFLICT_KEY = 'com.heunithen.dummysheet-mimprov/conflict';
  const MAGIC_ENABLED_KEY = 'com.heunithen.dummysheet-mimprov/magic-enabled';
  const WILL_ADJUST_CHANNEL = 'com.heunithen.dummysheet-mimprov/will-adjust';
  const RESOURCE_UPDATE_CHANNEL = 'com.heunithen.dummysheet-mimprov/resource-update';
  const PLAYER_RESOURCE_SYNC_CHANNEL = 'com.heunithen.dummysheet-mimprov/player-resource-sync';
  const WILL_SYNC_KEY = 'com.heunithen.dummysheet-mimprov/will-sync';
  const ROLL_MODIFIER_SYNC_CHANNEL = 'com.heunithen.dummysheet-mimprov/roll-modifier-sync';
  const ROLL_MODIFIER_KEY = 'com.heunithen.dummysheet-mimprov/roll-modifiers';
  const SESSION_RESET_CHANNEL = 'com.heunithen.dummysheet-mimprov/session-reset';
  const DICE_PLUS_SOURCE = 'com.heunithen.dummysheet-mimprov';
  const ROLL_NOTICE_CHANNEL = 'com.heunithen.dummysheet-mimprov/roll-notification';
  const ROLL_NOTICE_KEY = 'com.heunithen.dummysheet-mimprov/roll-notice';
  const SESSION_LOG_CHANNEL = 'com.heunithen.dummysheet-mimprov/session-log';
  const CONFLICT_ROLL_CHANNEL = 'com.heunithen.dummysheet-mimprov/conflict-roll';
  const SINGLE_RISK_ROLL_CHANNEL = 'com.heunithen.dummysheet-mimprov/single-risk-roll';
  const DELETE_CHARACTER_CHANNEL = 'com.heunithen.dummysheet-mimprov/delete-character';
  const PLAYER_MAGIC_KEY = 'com.heunithen.dummysheet-mimprov/player-magic';
  const EFFORT_STATE_REQUEST_CHANNEL = 'com.heunithen.dummysheet-mimprov/effort-state-request';
  const PLAYER_NOTES_KEY = 'com.heunithen.dummysheet-mimprov/player-notes';
  const SHARED_GM_NPCS_KEY = 'com.heunithen.dummysheet-mimprov/shared-important-npcs';
  const STATES = [
    { name: 'Mermado', enfoque: 'Instinto', detail: 'Lesión o limitación física.' },
    { name: 'Debilitado', enfoque: 'Tenacidad', detail: 'Enfermedad, intoxicación o debilidad física.' },
    { name: 'Ansioso', enfoque: 'Disciplina', detail: 'Miedo, terror o intimidación.' },
    { name: 'Confundido', enfoque: 'Ingenio', detail: 'Percepción o pensamiento alterados.' },
    { name: 'Abrumado', enfoque: 'Todos', detail: 'Siempre tira 2d6 y conserva el menor. Con una moneda para añadir un dado, tira 1d6.' },
  ];
  const APPROACHES = ['Tenacidad', 'Disciplina', 'Instinto', 'Ingenio'];
  const MAGIC_CATALOG = [
  {
    "id": "catalog_1",
    "category": "Percepción",
    "name": "Ojo del rastro",
    "effect": "Percibes huellas, rastros y señales recientes que normalmente pasarían inadvertidos.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_2",
    "category": "Percepción",
    "name": "Visión oculta",
    "effect": "Ves en la oscuridad o distingues detalles a gran distancia.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_3",
    "category": "Percepción",
    "name": "Lectura de vestigios",
    "effect": "Obtienes impresiones sobre un objeto o lugar a partir de los rastros que conserva.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_4",
    "category": "Percepción",
    "name": "Sentidos compartidos",
    "effect": "Percibes durante un breve tiempo a través de los sentidos de una criatura conocida.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_5",
    "category": "Comunicación",
    "name": "Voz distante",
    "effect": "Envías un mensaje breve a alguien cuya ubicación conoces.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_6",
    "category": "Comunicación",
    "name": "Lengua universal",
    "effect": "Comprendes y te haces entender por criaturas que hablan otros idiomas.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_7",
    "category": "Comunicación",
    "name": "Eco de los ausentes",
    "effect": "Formulas preguntas sencillas a un espíritu ligado al lugar u objeto.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_8",
    "category": "Protección",
    "name": "Manto protector",
    "effect": "Una fuerza invisible amortigua un golpe o peligro inmediato.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_9",
    "category": "Protección",
    "name": "Círculo de resguardo",
    "effect": "Delimita un área pequeña que dificulta la entrada de amenazas.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_10",
    "category": "Protección",
    "name": "Velo de resistencia",
    "effect": "Protege a una criatura de un elemento o peligro concreto durante un tiempo limitado.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_11",
    "category": "Protección",
    "name": "Barrera arcana",
    "effect": "Levanta una barrera que bloquea el paso o detiene una amenaza importante.",
    "magnitude": "extraordinary",
    "risk": "Alto"
  },
  {
    "id": "catalog_12",
    "category": "Restauración",
    "name": "Aliento vital",
    "effect": "Estabiliza a una criatura al borde de la muerte y la mantiene con vida.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_13",
    "category": "Restauración",
    "name": "Manos restauradoras",
    "effect": "Cierra heridas leves y alivia el dolor de una criatura.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_14",
    "category": "Restauración",
    "name": "Purificación",
    "effect": "Elimina una contaminación, veneno o influencia menor del cuerpo o de un objeto.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_15",
    "category": "Restauración",
    "name": "Restauración profunda",
    "effect": "Revierte una alteración física o espiritual grave, si existe una forma razonable de hacerlo.",
    "magnitude": "extraordinary",
    "risk": "Alto"
  },
  {
    "id": "catalog_16",
    "category": "Movimiento",
    "name": "Paso ligero",
    "effect": "Te desplazas brevemente sin hacer ruido y con mayor agilidad.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_17",
    "category": "Movimiento",
    "name": "Caída suspendida",
    "effect": "Reduce o anula el daño de una caída para una criatura.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_18",
    "category": "Movimiento",
    "name": "Salto imposible",
    "effect": "Permite superar de un salto una distancia u obstáculo extraordinarios.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_19",
    "category": "Movimiento",
    "name": "Umbral distante",
    "effect": "Abres un paso mágico entre dos lugares que puedes identificar con precisión.",
    "magnitude": "extraordinary",
    "risk": "Alto"
  },
  {
    "id": "catalog_20",
    "category": "Creación",
    "name": "Lumbre evocada",
    "effect": "Creas una pequeña llama o fuente de luz que dura un tiempo limitado.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_21",
    "category": "Creación",
    "name": "Manos invisibles",
    "effect": "Manipulas objetos pequeños a distancia, como si una mano invisible los moviera.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_22",
    "category": "Transformación",
    "name": "Forma prestada",
    "effect": "Alteras temporalmente un rasgo visible de tu apariencia o la de otra criatura.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_23",
    "category": "Transformación",
    "name": "Materia mutable",
    "effect": "Cambias temporalmente la forma o consistencia de una cantidad limitada de materia.",
    "magnitude": "extraordinary",
    "risk": "Alto"
  },
  {
    "id": "catalog_24",
    "category": "Control",
    "name": "Raíces apresadoras",
    "effect": "Haces surgir raíces, lianas o fibras que inmovilizan a un objetivo o bloquean un paso.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_25",
    "category": "Control",
    "name": "Orden imperceptible",
    "effect": "Implantas una instrucción breve y sencilla que una criatura puede resistir.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_26",
    "category": "Control",
    "name": "Dominio elemental",
    "effect": "Manipulas una masa importante de agua, fuego, aire o tierra dentro de límites claros.",
    "magnitude": "extraordinary",
    "risk": "Alto"
  },
  {
    "id": "catalog_27",
    "category": "Control",
    "name": "Voluntad sometida",
    "effect": "Restringes temporalmente las acciones de una criatura que no logra resistir el conjuro.",
    "magnitude": "extraordinary",
    "risk": "Alto"
  },
  {
    "id": "catalog_28",
    "category": "Daño",
    "name": "Proyectil arcano",
    "effect": "Lanzas un impacto mágico preciso contra un objetivo visible.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_29",
    "category": "Daño",
    "name": "Estallido elemental",
    "effect": "Provocas una explosión localizada de fuego, hielo, electricidad u otra fuerza elemental.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_30",
    "category": "Daño",
    "name": "Lanza devastadora",
    "effect": "Concentras energía en un ataque mágico de gran potencia contra un objetivo.",
    "magnitude": "extraordinary",
    "risk": "Alto"
  },
  {
    "id": "catalog_31",
    "category": "Daño",
    "name": "Tormenta desatada",
    "effect": "Desatas una fuerza elemental sobre una zona amplia, afectando a varios objetivos expuestos.",
    "magnitude": "extraordinary",
    "risk": "Alto"
  },
  {
    "id": "catalog_32",
    "category": "Ilusión",
    "name": "Imagen fugaz",
    "effect": "Creas una imagen o sonido breve que puede engañar a quien no lo examine de cerca.",
    "magnitude": "simple",
    "risk": "Bajo"
  },
  {
    "id": "catalog_33",
    "category": "Ilusión",
    "name": "Rostro ajeno",
    "effect": "Adoptas la apariencia de otra persona durante un tiempo limitado.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_34",
    "category": "Ilusión",
    "name": "Escenario ilusorio",
    "effect": "Proyectas una escena compleja que altera lo que otros ven y oyen en un área.",
    "magnitude": "extraordinary",
    "risk": "Alto"
  },
  {
    "id": "catalog_35",
    "category": "Invocación",
    "name": "Familiar espiritual",
    "effect": "Llamas a un pequeño espíritu que observa, transmite señales o realiza tareas sencillas.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_36",
    "category": "Invocación",
    "name": "Compañero salvaje",
    "effect": "Convocas temporalmente una criatura natural que puede ayudarte en tareas sencillas.",
    "magnitude": "moderate",
    "risk": "Medio"
  },
  {
    "id": "catalog_37",
    "category": "Invocación",
    "name": "Guardián espectral",
    "effect": "Invocas una presencia protectora que defiende un lugar o a una criatura durante un tiempo limitado.",
    "magnitude": "extraordinary",
    "risk": "Alto"
  }
] as const;
  const ARCHETYPES: Record<string, { description: string; approaches: Record<string, number>; traits: string[] }> = {
    'Valiente': { description: 'Se enfrenta a los peligros sin retroceder. Actúa con decisión cuando otros dudan, soporta la presión y está dispuesto a ponerse en riesgo para proteger o defender aquello que considera importante.', approaches: { Tenacidad: 1, Disciplina: 0, Instinto: 1, Ingenio: 0 }, traits: ['Peleador', 'Superviviente'] },
    'Místico': { description: 'Se interesa por lo oculto, lo inexplicable y las fuerzas que escapan a la comprensión cotidiana. Observa señales, busca significados y conoce prácticas, tradiciones o saberes poco comunes.', approaches: { Tenacidad: 0, Disciplina: 1, Instinto: 1, Ingenio: 0 }, traits: ['Observador', 'Conocedor de...'] },
    'Investigador': { description: 'Se dedica a descubrir respuestas mediante el estudio, la observación y el análisis. Reúne información, examina pruebas, reconstruye acontecimientos y conecta indicios para comprender lo ocurrido.', approaches: { Tenacidad: 0, Disciplina: 1, Instinto: 0, Ingenio: 1 }, traits: ['Investigador', 'Conocedor de...'] },
    'Atlético': { description: 'Destaca por su preparación física y el dominio de su cuerpo. Confía en su fuerza, coordinación, velocidad y resistencia para superar obstáculos y realizar esfuerzos exigentes.', approaches: { Tenacidad: 1, Disciplina: 0, Instinto: 1, Ingenio: 0 }, traits: ['Atlético', 'Superviviente'] },
    'Sociable': { description: 'Se desenvuelve con facilidad entre otras personas. Sabe comunicarse, generar confianza, negociar y reunir voluntades para alcanzar objetivos compartidos.', approaches: { Tenacidad: 0, Disciplina: 1, Instinto: 0, Ingenio: 1 }, traits: ['Persuasivo', 'Liderazgo'] }
  };
  const TRAITS = [
    'Atlético', 'Conocedor de...', 'Espadachín', 'Investigador', 'Furtivo',
    'Iniciado en lo arcano', 'Intimidante', 'Liderazgo', 'Maestro Chasquilla', 'Observador',
    'Peleador', 'Persuasivo', 'Sanador', 'Superviviente', 'Tirador', 'Personalizado'
  ];
  const GENRE_KEY = 'com.heunithen.dummysheet-mimprov/genre';
  const SESSION_KEY = 'com.heunithen.dummysheet-mimprov/session';
  const GENRES = [{id:'fantasy',label:'Fantasía'},{id:'scifi',label:'Ciencia ficción'},{id:'horror',label:'Terror'},{id:'modern',label:'Contemporánea'},{id:'postapoc',label:'Postapocalíptica'}];
  const GENRE_TRAIT_LABELS: Record<string, Record<string,string>> = {
    fantasy:{'Maestro Chasquilla':'Herrero','Tirador':'Arquero'},
    scifi:{'Espadachín':'Duelista','Investigador':'Analista','Furtivo':'Infiltrador','Liderazgo':'Coordinador','Maestro Chasquilla':'Técnico'},
    horror:{'Maestro Chasquilla':'Reparador'},
    modern:{'Maestro Chasquilla':'Técnico'},
    postapoc:{'Furtivo':'Merodeador','Maestro Chasquilla':'Mecánico'}
  };
  const KNOWLEDGE_BY_GENRE: Record<string,string[]> = {
    fantasy:["Historia","Geografía","Religión","Ocultismo","Naturaleza","Bestiario","Alquimia","Política","Sociedad","Tecnología","Guerra","Arte","Comercio"],
    scifi:["Historia","Geografía","Religión","Ocultismo","Naturaleza","Bestiario","Alquimia","Política","Sociedad","Tecnología","Guerra","Arte","Comercio"],
    horror:["Historia","Geografía","Religión","Ocultismo","Naturaleza","Bestiario","Alquimia","Política","Sociedad","Tecnología","Guerra","Arte","Comercio"],
    modern:["Historia","Geografía","Religión","Ocultismo","Naturaleza","Bestiario","Alquimia","Política","Sociedad","Tecnología","Guerra","Arte","Comercio"],
    postapoc:["Historia","Geografía","Religión","Ocultismo","Naturaleza","Bestiario","Alquimia","Política","Sociedad","Tecnología","Guerra","Arte","Comercio"]
  };
  const GENRE_EQUIPMENT: Record<string,Record<string,string[]>> = {
    fantasy:{'Atlético':['Cuerda de escalada','Botas de viaje','Guantes de cuero'],'Conocedor de...':['Libro de referencia','Notas de estudio','Instrumento de oficio'],'Espadachín':['Espada','Vaina','Piedra de afilar'],'Investigador':['Libreta','Lápiz de carbón','Lupa'],'Furtivo':['Capa con capucha','Ganzúas artesanales','Ropa discreta'],'Intimidante':['Armadura intimidante','Trofeo amenazador','Insignia de reputación'],'Liderazgo':['Estandarte','Cuerno de mando','Mapa de campaña'],'Maestro Chasquilla':['Martillo de herrero','Tenazas','Herramientas de forja'],'Observador':['Catalejo','Linterna','Espejo pequeño'],'Peleador':['Guantes reforzados','Vendas','Protección de cuero'],'Persuasivo':['Ropa elegante','Sello personal','Regalo de cortesía'],'Superviviente':['Cantimplora','Pedernal','Manta de viaje'],'Tirador':['Arco','Carcaj','Flechas']},
    scifi:{'Atlético':['Arnés de movilidad','Calzado magnético','Suero hidratante'],'Conocedor de...':['Terminal portátil','Base de datos','Kit de análisis'],'Espadachín':['Hoja de energía','Empuñadura de repuesto','Funda magnética'],'Investigador':['Terminal de análisis','Grabador','Escáner de evidencias'],'Furtivo':['Traje de camuflaje','Silenciador de pasos','Herramienta de acceso'],'Intimidante':['Armadura táctica','Insignia de rango','Máscara amenazante'],'Liderazgo':['Comunicador de escuadra','Proyector de mapas','Identificador de mando'],'Maestro Chasquilla':['Multiherramienta técnica','Escáner de circuitos','Kit de reparación'],'Observador':['Sensor óptico','Visor de largo alcance','Detector de movimiento'],'Peleador':['Guantes de impacto','Protector corporal','Refuerzo de nudillos'],'Persuasivo':['Identificación profesional','Traductor universal','Obsequio diplomático'],'Superviviente':['Filtro de aire','Ración compacta','Manta térmica'],'Tirador':['Rifle de precisión','Mira','Cargador adicional']},
    horror:{'Atlético':['Linterna frontal','Calzado resistente','Cuerda'],'Conocedor de...':['Archivo de recortes','Libro especializado','Grabadora de voz'],'Espadachín':['Espada antigua','Vaina','Piedra de afilar'],'Investigador':['Libreta de evidencias','Cámara','Lupa'],'Furtivo':['Ropa oscura','Guantes','Herramientas de apertura'],'Intimidante':['Vestimenta amenazante','Máscara inquietante','Objeto perturbador'],'Liderazgo':['Radio portátil','Plano del lugar','Silbato'],'Maestro Chasquilla':['Caja de herramientas','Alicates','Cinta aislante'],'Observador':['Linterna','Binoculares','Cámara compacta'],'Peleador':['Vendas','Guantes resistentes','Protección improvisada'],'Persuasivo':['Documentos de identidad','Grabadora','Objeto de confianza'],'Superviviente':['Botiquín','Agua embotellada','Manta'],'Tirador':['Arma a distancia apropiada','Linterna de montaje','Munición']},
    modern:{'Atlético':['Ropa deportiva','Zapatillas','Botella de agua'],'Conocedor de...':['Manual profesional','Computador portátil','Herramienta de medición'],'Espadachín':['Espada deportiva','Protección de entrenamiento','Bolso de transporte'],'Investigador':['Libreta','Grabadora','Cámara'],'Furtivo':['Ropa discreta','Guantes','Herramienta de apertura'],'Intimidante':['Vestimenta formal','Credencial de autoridad','Accesorio intimidante'],'Liderazgo':['Teléfono','Agenda de contactos','Presentación o plano'],'Maestro Chasquilla':['Caja de herramientas','Multímetro','Taladro'],'Observador':['Cámara','Binoculares','Linterna'],'Peleador':['Guantes de entrenamiento','Vendas','Protector bucal'],'Persuasivo':['Tarjetas de presentación','Teléfono','Obsequio de cortesía'],'Superviviente':['Botiquín','Botella de agua','Manta de emergencia'],'Tirador':['Equipo de tiro deportivo','Protección ocular','Protección auditiva']},
    postapoc:{'Atlético':['Botas resistentes','Cuerda','Mochila ligera'],'Conocedor de...':['Manual deteriorado','Cuaderno de apuntes','Herramienta especializada'],'Espadachín':['Machete','Piedra de afilar','Funda reforzada'],'Investigador':['Mapa usado','Libreta','Lupa improvisada'],'Furtivo':['Ropa de camuflaje','Máscara antipolvo','Herramienta de apertura'],'Intimidante':['Armadura improvisada','Trofeo amenazador','Emblema de banda'],'Liderazgo':['Radio reparada','Mapa de rutas','Silbato'],'Maestro Chasquilla':['Llave inglesa','Alicates','Piezas reutilizables'],'Observador':['Prismáticos','Espejo de señales','Linterna'],'Peleador':['Guantes reforzados','Vendas','Protección artesanal'],'Persuasivo':['Mercancía de trueque','Credencial antigua','Objeto de intercambio'],'Superviviente':['Cantimplora','Filtro de agua','Manta térmica'],'Tirador':['Arma a distancia apropiada','Mira artesanal','Munición']}
  };

  const APPROACH_DESCRIPTIONS: Record<string, { long: string; short: string }> = {
    Tenacidad: {
      long: 'Representa la resistencia física y mental, la determinación y la capacidad de soportar presión. Se utiliza para aguantar dolor, cansancio, privaciones o situaciones extremas, mantener el esfuerzo pese a las dificultades y no ceder ante amenazas, sufrimiento o adversidad.',
      short: 'Resistir, soportar presión y mantener la determinación.'
    },
    Disciplina: {
      long: 'Representa la capacidad de controlar conscientemente las propias emociones, impulsos y acciones. Se utiliza para mantener la compostura bajo presión, contener una reacción, sostener la concentración, seguir un plan y actuar con precisión sin dejarse dominar por el miedo, la ira o las distracciones.',
      short: 'Controlar las emociones, los impulsos y las propias acciones.'
    },
    Ingenio: {
      long: 'Representa la inteligencia práctica y la capacidad de comprender situaciones y encontrar soluciones. Se utiliza para deducir, investigar, recordar información útil, detectar patrones, relacionar indicios, improvisar estrategias y resolver problemas mediante el razonamiento.',
      short: 'Razonar, deducir y encontrar soluciones.'
    },
    Instinto: {
      long: 'Representa la capacidad de reaccionar de manera inmediata ante lo que sucede, guiándose por los reflejos y la percepción espontánea. Se utiliza para responder a peligros repentinos, esquivar, anticipar movimientos, actuar sin deliberar y aprovechar una oportunidad antes de que desaparezca.',
      short: 'Reaccionar de inmediato y actuar por reflejo.'
    }
  };
  const TRAIT_DESCRIPTIONS: Record<string, { long: string; short: string }> = {
    'Atlético': {
      long: 'Tienes una buena condición física y sabes aprovechar tu fuerza, resistencia y coordinación. Este Rasgo resulta útil al correr, saltar, trepar, nadar, mantener esfuerzos físicos prolongados o superar obstáculos que exigen preparación corporal.',
      short: 'Aprovechar tu condición física para superar desafíos corporales.'
    },
    'Conocedor de...': {
      long: 'Posees conocimientos y experiencia en un campo específico que defines al elegir el Rasgo. Puedes reconocer elementos propios de esa materia, comprender información especializada, recordar procedimientos y resolver problemas relacionados con ese ámbito.',
      short: 'Aplicar conocimientos y experiencia en el campo que definiste.'
    },
    'Iniciado en lo arcano': {
      long: 'Has comenzado a estudiar o practicar las artes arcanas. Reconoces símbolos, tradiciones y principios mágicos, y sabes realizar conjuros cuando la ambientación permite la magia.',
      short: 'Reconocer y practicar principios básicos de la magia.'
    },
    'Espadachín': {
      long: 'Tienes entrenamiento y experiencia en el uso de espadas. Sabes manejar este tipo de arma, medir distancias, encontrar aperturas y aprovechar sus características en un enfrentamiento o en otras situaciones donde sea relevante tu dominio de la espada.',
      short: 'Usar espadas con técnica y experiencia.'
    },
    'Investigador': {
      long: 'Sigues pistas, interrogas testigos, comparas declaraciones, descubres mentiras y conectas indicios.',
      short: 'Seguir pistas, relacionar indicios y reconstruir hechos.'
    },
    'Furtivo': {
      long: 'Sabes evitar llamar la atención y desplazarte sin ser detectado. Puedes ocultarte, moverte en silencio, aprovechar sombras y coberturas, infiltrarte o pasar inadvertido cuando la situación permite actuar con discreción.',
      short: 'Ocultarte, infiltrarte y actuar sin llamar la atención.'
    },
    'Intimidante': {
      long: 'Proyectas una presencia amenazante y sabes utilizarla para imponer respeto o temor. Puedes presionar a otros mediante tu actitud, reputación, aspecto o palabras, haciendo evidente que enfrentarte o contrariarte puede tener consecuencias.',
      short: 'Imponer temor o presión mediante tu presencia.'
    },
    'Liderazgo': {
      long: 'Sabes organizar, dirigir y coordinar a otras personas. Puedes transmitir instrucciones, mantener unido a un grupo, distribuir responsabilidades, tomar la iniciativa y orientar los esfuerzos colectivos hacia un objetivo común.',
      short: 'Dirigir, coordinar y mantener unido a un grupo.'
    },
    'Maestro Chasquilla': {
      long: 'Tienes habilidad práctica para reparar, adaptar, montar y construir cosas con los materiales y herramientas disponibles. Puedes improvisar arreglos, comprender mecanismos sencillos y encontrar soluciones manuales cuando no cuentas con el equipo ideal.',
      short: 'Reparar, adaptar e improvisar soluciones prácticas.'
    },
    'Observador': {
      long: 'Percibes detalles fuera de lugar y detectas movimientos, sonidos o señales que otros pasan por alto. Observas lo que ocurre, pero no interpretas indicios ni reconstruyes hechos: eso corresponde a Investigador.',
      short: 'Detectar detalles, movimientos, sonidos y señales.'
    },
    'Peleador': {
      long: 'Tienes experiencia enfrentándote físicamente a otras personas, especialmente en combate cuerpo a cuerpo. Sabes golpear, forcejear, derribar, defenderte y aprovechar tu cuerpo en una pelea sin depender necesariamente de armas.',
      short: 'Enfrentarte a otros cuerpo a cuerpo.'
    },
    'Persuasivo': {
      long: 'Sabes comunicarte para convencer, negociar y conseguir la cooperación de otras personas. Puedes argumentar, generar confianza, presentar propuestas de manera convincente y adaptar tu discurso a lo que le importa a tu interlocutor.',
      short: 'Convencer, negociar y conseguir la cooperación de otros.'
    },
    'Sanador': {
      long: 'Sabes atender heridas, estabilizar a personas, reconocer síntomas y aplicar cuidados. Puedes prestar primeros auxilios y tratar lesiones dentro de tus conocimientos; los procedimientos complejos requieren instrumental y suministros adecuados.',
      short: 'Atender heridas, estabilizar y aplicar cuidados.'
    },
    'Superviviente': {
      long: 'Sabes desenvolverte en entornos difíciles y cubrir necesidades básicas cuando faltan comodidades o recursos. Puedes orientarte, encontrar refugio, reconocer peligros naturales, conseguir recursos y tomar precauciones para mantenerte a salvo.',
      short: 'Orientarte y mantenerte a salvo en entornos difíciles.'
    },
    'Tirador': {
      long: 'Tienes práctica con armas a distancia y sabes apuntar, calcular trayectorias y elegir el momento adecuado para disparar o lanzar. Este Rasgo representa tu experiencia al atacar objetivos que se encuentran fuera del alcance cuerpo a cuerpo.',
      short: 'Apuntar y atacar con armas a distancia.'
    }
  };
  const EQUIPMENT: Record<string, string[]> = {
    'Atlético': ['Cuerda', 'Guantes de agarre', 'Botella de agua'],
    'Conocedor de...': ['Cuaderno de referencia', 'Instrumento de medición', 'Kit básico de trabajo'],
    'Iniciado en lo arcano': ['Cuaderno o grimorio arcano', 'Foco mágico', 'Componentes rituales'],
    'Espadachín': ['Espada', 'Escudo', 'Vaina'],
    'Furtivo': ['Capa con capucha', 'Ropa oscura', 'Herramientas de apertura sencillas'],
    'Intimidante': ['Vestimenta intimidante', 'Insignia o símbolo de autoridad', 'Accesorio amenazante'],
    'Maestro Chasquilla': ['Juego de herramientas manuales', 'Alicates', 'Cinta métrica'],
    'Observador': ['Lupa', 'Linterna', 'Espejo de inspección'],
    'Peleador': ['Guantes de combate', 'Vendas para las manos', 'Protector corporal ligero'],
    'Persuasivo': ['Vestimenta apropiada para negociar', 'Documento o credencial de presentación', 'Objeto de intercambio o cortesía'],
    'Sanador': ['Botiquín', 'Vendas y apósitos', 'Instrumental médico básico'],
    'Tirador': ['Arco', 'Carcaj', 'Flechas'],
    'Investigador': ['Libreta de notas', 'Lápiz', 'Lupa'],
    'Liderazgo': ['Insignia de autoridad', 'Silbato', 'Mapa del grupo'],
    'Superviviente': ['Cantimplora', 'Pedernal y yesca', 'Manta de viaje']
  };

  type Item = { id: number; name: string; trait: string };
  type Character = {
    name: string; archetype: string; concept: string; age: string; appearance: string; experience: string; notes: string; portrait?: string;
    approaches: Record<string, number>; traits: string[]; inventory: Item[]; customTraits?: Record<string, string>;
    will: number; maxWill: number; created: boolean;
  };
  const blankCharacter = (): Character => ({
    name: '', archetype: '', concept: '', age: '', appearance: '', experience: '', notes: '', portrait: '',
    approaches: { Tenacidad: 0, Disciplina: 0, Instinto: 0, Ingenio: 0 },
    traits: [], inventory: [], customTraits: {}, will: 4, maxWill: 4, created: false
  });

  function normalizeApproaches(value: any): Record<string, number> {
    const source = value && typeof value === 'object' ? value : {};
    return {
      Tenacidad: Number(source.Tenacidad) || 0,
      Disciplina: Number(source.Disciplina ?? source.Control) || 0,
      Instinto: Number(source.Instinto ?? source.Rapidez) || 0,
      Ingenio: Number(source.Ingenio ?? source.Astucia) || 0
    };
  }

  let character: Character = blankCharacter();
  let loaded = false;
  let step = 0;
  let nameStyle = 'fantasy';
  let nameGender = 'masculine';
  $: nameOptions = getNameOptions(nameStyle, nameGender);
  function generateRandomName() {
    const surnames = getSurnameOptions(nameStyle);
    if (!nameOptions.length || !surnames.length) return;
    const firstName = nameOptions[Math.floor(Math.random() * nameOptions.length)];
    const surname = surnames[Math.floor(Math.random() * surnames.length)];
    character.name = `${firstName} ${surname}`;
    updateCharacter();
  }
  let conceptGenre = 'fantasy';
  $: conceptOptions = getConceptOptions(conceptGenre);
  let appearanceAge: AppearanceAge = 'young';
  let appearanceGender: AppearanceGender = 'male';
  function syncAppearanceAge() {
    character.age = APPEARANCE_AGES.find((age) => age.value === appearanceAge)?.label || '';
  }
  function generateRandomAppearance() {
    character.appearance = getRandomAppearance(appearanceAge, appearanceGender);
    updateCharacter();
  }
  function generateRandomConcept() {
    if (!conceptOptions.length) return;
    character.concept = conceptOptions[Math.floor(Math.random() * conceptOptions.length)];
  }
  let approachDraft: Record<string, number> = { Tenacidad: 0, Disciplina: 0, Instinto: 0, Ingenio: 0 };
  let traitDraft = '';
  let customTraitField = '';
  let customTraitDescription = '';
  let equipmentDraft: string[] = [];
  let editingCharacter = false;
  let activeTab = 'hoja';
  let cityMapShared = false;
  type SavedCharacter = { id: string; name: string; savedAt: number; character: Character; spells: any[]; states: string[] };
  let savedCharacters: SavedCharacter[] = [];
  let activeSavedCharacterId: string | null = null;
  const savedCharactersKey = 'mimprov-saved-characters-v1';
  let playerMagicRecord: any = { spells: [] };
  let selectedMagicSpellId = '';
  let gmTracker: any = { players: {}, conflict: { active: false, danger: 'Bajo' }, magicEnabled: true };
  let magicEnabled = true;
  let conflictActive = false;
  let conflictDanger = 'Bajo';
  let singleRollRisk: { id: string; danger: string } | null = null;
  let gmLoaded = false;
  type GmNpc = { genre: GmNpcGenre; name: string; appearance: string; personality: string; nameGender?: GmNpcNameGender; appearanceAge?: AppearanceAge; appearanceGender?: AppearanceGender };
  let gmNpcCharacters: GmNpc[] = [];
  let selectedGmNpcGenre: GmNpcGenre = 'fantasy';
  type GmSavedNote = { id: string; text: string; savedAt: number };
  let gmNpcNoteDraft = '';
  let gmNpcNotes: GmSavedNote[] = [];
  let sharedGmNpcs: Array<{ id: string; npc: GmNpc; hidden?: boolean }> = [];
  let selectedGenre = 'fantasy';
  let sessionStarted = false;
  let playerNotes = '';
  let playerNotesStorageKey = '';
  let effortCoinsStorageKey = 'mimprov-effort-coins-v1-local-local';
  let visibleStates: string[] = [];
  let activeStates: string[] = [];
  let selectedEquipmentIds: number[] = [];
  const ACTIVE_STATES_KEY = 'com.heunithen.dummysheet-mimprov/active-states';
  const SELECTED_EQUIPMENT_KEY = 'com.heunithen.dummysheet-mimprov/selected-equipment';
  let visibleEffortCoins = 3;
  let visibleConflictActive = false;
  let effortDiceBonus = 0;
  let rollHelp = false;
  let selectedPlayerId = '';
  let gmSheetApproach = '';
  let gmSheetTrait = '';
  let gmSheetModifier: 'normal' | 'advantage' | 'disadvantage' = 'normal';
  let gmSheetEquipmentIds: number[] = [];
  let gmSheetEffortBonus = 0;
  let gmSheetLastRoll: any = null;
  let gmSheetSelectedSpellId = '';
  let gmSheetError = '';
  let selectedApproach = '';
  let sheetApproachSelected = false;
  let selectedTrait = '';
  let selectedState = '';
  let rollModifier = 'normal';
  let lastWillSyncRequestId = '';
  let lastRoll: { dice: number[]; kept: number; pool: number; result: string; critical: boolean; notation?: string; summary?: string; approach?: string; retryNotation?: string; retryPool?: number } | null = null;
  let rollToast: { text: string; type: 'success' | 'consequence' | 'failure' } | null = null;
  let rollToastTimer: ReturnType<typeof setTimeout> | null = null;
  let lastDisplayedRollNoticeId = '';
  let rollHistory: Array<{ id: string; timestamp: number; approach: string; dice: number[]; kept: number; result: string; critical: boolean; notation: string }> = [];
  let rollHistoryKey = '';
  let sessionLog: Array<{ id: string; timestamp: number; playerId: string; playerName: string; type: string; title: string; detail: string; result?: string; dice?: number[]; kept?: number }> = [];
  let sessionLogKey = '';
  let sessionLogCopyStatus = '';
  let pendingRerollWillRecovery = 0;
  let dicePlusError = '';
  let pendingDiceRoll: { rollId: string; pool: number; notation: string; approach: string; effortReroll: boolean; conflictActive: boolean; danger: string; riskLevel: string; singleRiskId?: string; targetPlayerId?: string; targetPlayerName?: string } | null = null;

  function savePlayerNotes(event: Event) {
    playerNotes = (event.currentTarget as HTMLTextAreaElement).value;
    if (playerNotesStorageKey) localStorage.setItem(playerNotesStorageKey, playerNotes);
    if (OBR.isAvailable) {
      OBR.player.setMetadata({ [PLAYER_NOTES_KEY]: playerNotes }).catch((error) => {
        console.error('No se pudieron guardar las notas del jugador en Owlbear:', error);
      });
    }
  }

  function riskValue(level: string | undefined) { return ({ Bajo: 1, Medio: 2, Alto: 3 } as Record<string, number>)[String(level || '')] || 0; }
  function highestRisk(first: string | undefined, second: string | undefined) { return riskValue(first) >= riskValue(second) ? (riskValue(first) ? String(first) : 'Ninguno') : String(second); }
  function spellRiskLevel(spell: any) { return ['Bajo', 'Medio', 'Alto'].includes(spell?.risk) ? spell.risk : spell?.magnitude === 'extraordinary' ? 'Alto' : spell?.magnitude === 'moderate' ? 'Medio' : 'Bajo'; }
  function resetSheetRollSelection() {
    selectedApproach = '';
    sheetApproachSelected = false;
    selectedTrait = '';
    rollHelp = false;
    rollModifier = 'normal';
  }

  $: approachTotal = APPROACHES.reduce((sum, name) => sum + (Number(approachDraft[name]) || 0), 0);
  $: approachValid = approachTotal === 4 && APPROACHES.every(name => {
    const value = Number(approachDraft[name]) || 0;
    const fixed = ARCHETYPES[character.archetype]?.approaches[name] || 0;
    return value >= fixed && value <= 2;
  });
  $: myPlayer = $PartyStore.find(p => p.id === $currentPlayerId);
  // El rol llega de forma asíncrona desde Owlbear. Asegura una pestaña válida al cambiar de rol.
  $: if ($isGM && activeTab !== 'gm' && activeTab !== 'reglamento' && activeTab !== 'pnj' && activeTab !== 'pnj-notas' && activeTab !== 'pnj-fichas' && activeTab !== 'mapa') activeTab = 'gm';
  $: if (!$isGM && activeTab === 'mapa' && !cityMapShared) activeTab = 'hoja';
  $: if (!$isGM && !magicEnabled && activeTab === 'magia') activeTab = 'hoja';
  $: if (!$isGM && activeTab === 'gm') activeTab = 'hoja';
  $: if (!$isGM && $currentPlayerId) loadSavedCharacters();
  $: partyMembers = $PartyStore.filter(p => p.role !== 'GM' && getPlayerCharacter(p)?.created === true);
  // Incluye la ficha local del jugador actual aunque PartyStore aún no haya refrescado sus metadatos.
  $: playerImportantMembers = (() => {
    const members = [...partyMembers];
    if (!$isGM && character?.created === true && $currentPlayerId && !members.some((player) => player.id === $currentPlayerId)) {
      const ownPlayer = myPlayer || { id: $currentPlayerId, name: '', role: 'PLAYER', metadata: {} };
      members.push({ ...ownPlayer, metadata: { ...(ownPlayer.metadata || {}), [DATA_KEY]: clone(character) } });
    }
    return members;
  })();
  $: if ($isGM && partyMembers.length && !partyMembers.some(p => p.id === selectedPlayerId)) selectedPlayerId = partyMembers[0].id;
  $: selectedPlayer = partyMembers.find(p => p.id === selectedPlayerId);
  $: selectedCharacter = selectedPlayer?.metadata?.[DATA_KEY] as Character;
  $: gmSheetCharacter = selectedPlayer ? { ...getPlayerCharacter(selectedPlayer), will: Number(gmTracker.players?.[selectedPlayerId]?.will ?? getPlayerCharacter(selectedPlayer)?.will ?? 0) } : undefined;
  $: gmSheetStates = selectedPlayerId ? [...(gmTracker.players?.[selectedPlayerId]?.states || [])] : [];
  $: gmSheetEffortCoins = Math.max(0, Math.min(3, Number(gmTracker.players?.[selectedPlayerId]?.effortCoins ?? 3)));
  $: gmSheetSpells = selectedPlayer?.metadata?.[PLAYER_MAGIC_KEY]?.spells || [];
  $: gmSheetSelectedSpell = gmSheetSpells.find((spell: any) => spell.id === gmSheetSelectedSpellId);
  $: gmSheetSelectedEquipment = gmSheetEquipmentIds.filter((id) => gmSheetCharacter?.inventory?.some((item: any) => Number(item.id) === id));
  $: gmSheetStatePenalty = gmSheetStates.some((stateName) => { const state = STATES.find((item) => item.name === stateName); return stateName !== 'Abrumado' && !!state && (state.enfoque === gmSheetApproach || state.enfoque === 'Todos'); }) ? 1 : 0;
  $: gmSheetForcedLow = gmSheetStates.includes('Abrumado') || Number(gmSheetCharacter?.will || 0) <= 0;
  $: gmSheetDicePool = gmSheetForcedLow ? (gmSheetEffortBonus > 0 ? 1 : 2) : Math.max(0, Number(gmSheetCharacter?.approaches?.[gmSheetApproach] || 0) + (gmSheetTrait && gmSheetCharacter?.traits?.includes(gmSheetTrait) ? 1 : 0) + gmSheetSelectedEquipment.length + (gmSheetModifier === 'advantage' ? 1 : gmSheetModifier === 'disadvantage' ? -1 : 0) - gmSheetStatePenalty + gmSheetEffortBonus);
  $: gmSheetNotation = gmSheetForcedLow ? (gmSheetEffortBonus > 0 ? '1d6' : '2d6kl1') : gmSheetDicePool <= 0 ? '2d6kl1' : `${gmSheetDicePool}d6kh1`;
  $: createdCharacterCount = partyMembers.filter(p => getPlayerCharacter(p)?.created).length;
  $: conflictParticipants = partyMembers;


  function traitLabel(trait: string, genre: string = selectedGenre): string {
    const base = trait.startsWith('Conocedor de ') ? 'Conocedor de...' : trait;
    const label = GENRE_TRAIT_LABELS[genre]?.[base] || base;
    return trait.startsWith('Conocedor de ') ? label.replace(/\.\.\.$/, '') + ' ' + trait.slice('Conocedor de '.length) : label;
  }
  function knowledgeOptions(genre: string = selectedGenre): string[] { return KNOWLEDGE_BY_GENRE[genre] || KNOWLEDGE_BY_GENRE.fantasy; }
  function equipmentForTrait(trait: string): string[] {
    const base = trait.startsWith('Conocedor de ') ? 'Conocedor de...' : trait;
    return GENRE_EQUIPMENT[selectedGenre]?.[base] || EQUIPMENT[base] || ['', '', ''];
  }
  // Presenta el mismo objeto de equipo con el nombre de la ambientación activa.
  // Los nombres personalizados no se alteran; solo se traducen los objetos sugeridos por el sistema.
  function equipmentDisplayName(item: Item, genre: string = selectedGenre): string {
    const base = item.trait.startsWith('Conocedor de ') ? 'Conocedor de...' : item.trait;
    const matchingSets = [EQUIPMENT[base] || [], ...Object.values(GENRE_EQUIPMENT).map((genre) => genre[base] || [])];
    for (const set of matchingSets) {
      const index = set.indexOf(item.name);
      if (index >= 0) return GENRE_EQUIPMENT[genre]?.[base]?.[index] || item.name;
    }
    return item.name;
  }
  async function changeGenre(genre: string) {
    if (!GENRES.some(item => item.id === genre)) return;
    selectedGenre = genre;
    try { if (OBR.isAvailable) await OBR.room.setMetadata({ [GENRE_KEY]: genre }); }
    catch (error) { console.error('No se pudo guardar la ambientación', error); }
  }

  async function startNewSession() {
    if (!$isGM || !OBR.isAvailable) return;
    if (!confirm('¿Iniciar una nueva sesión? Todas las fichas recuperarán 4 puntos de Voluntad, eliminarán sus Estados y recibirán 3 monedas de esfuerzo.')) return;
    try {
      const players = await OBR.party.getPlayers();
      players.filter((player: any) => player.role !== 'GM').forEach((player: any) => {
        const tracker = playerTracker(player.id);
        tracker.states = [];
      });
      Object.values(gmTracker.players || {}).forEach((tracker: any) => {
        tracker.states = [];
      });
      saveGmTracker();
      await OBR.broadcast.sendMessage(SESSION_RESET_CHANNEL, {
        action: 'RESET_SESSION',
        requestedAt: Date.now()
      }, { destination: 'ALL' });
      await OBR.room.setMetadata({ [SESSION_KEY]: { active: true, startedAt: Date.now() } });
      sessionStarted = true;
    } catch (error) {
      console.error('No se pudo iniciar la sesión', error);
    }
  }

  function clone<T>(value: T): T { return JSON.parse(JSON.stringify(value)); }
  function loadRollHistory() {
    if (!rollHistoryKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(rollHistoryKey) || '[]');
      rollHistory = Array.isArray(saved) ? saved.slice(0, 50) : [];
    } catch { rollHistory = []; }
  }
  function saveRollHistory() {
    if (!rollHistoryKey) return;
    try { localStorage.setItem(rollHistoryKey, JSON.stringify(rollHistory.slice(0, 50))); }
    catch (error) { console.error('No se pudo guardar el registro de tiradas', error); }
  }
  function recordRoll(roll: { approach: string; notation: string }, dice: number[], kept: number, result: string, critical: boolean) {
    const entry = {
      id: `roll_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(), approach: roll.approach, dice: [...dice], kept, result, critical, notation: roll.notation
    };
    rollHistory = [entry, ...rollHistory].slice(0, 50);
    saveRollHistory();
  }
  function appendSessionLog(entry: any, broadcast = true) {
    const normalized = { id: entry.id || `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, timestamp: Number(entry.timestamp) || Date.now(), playerId: String(entry.playerId || $currentPlayerId || ''), playerName: String(entry.playerName || character.name || 'Jugador'), type: String(entry.type || 'roll'), title: String(entry.title || 'Actividad'), detail: String(entry.detail || ''), result: entry.result, dice: Array.isArray(entry.dice) ? [...entry.dice] : undefined, kept: Number.isFinite(Number(entry.kept)) ? Number(entry.kept) : undefined };
    if (sessionLog.some(item => item.id === normalized.id)) return;
    sessionLog = [normalized, ...sessionLog].slice(0, 250);
    if (sessionLogKey) { try { localStorage.setItem(sessionLogKey, JSON.stringify(sessionLog)); } catch (error) { console.error('No se pudo guardar el registro de sesión', error); } }
    if (broadcast && OBR.isAvailable) OBR.broadcast.sendMessage(SESSION_LOG_CHANNEL, normalized, { destination: 'ALL' }).catch(error => console.error('No se pudo compartir el registro de sesión', error));
  }
  async function copySessionLog() {
    const entries = sessionLog.filter(entry => $isGM || entry.playerId === $currentPlayerId).slice().sort((a, b) => a.timestamp - b.timestamp);
    if (!entries.length) return;
    const lines = ['REGISTRO DE PARTIDA', ''];
    entries.forEach(entry => {
      const date = new Date(entry.timestamp).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });
      lines.push(`[${date}] ${$isGM ? entry.playerName + ' — ' : ''}${entry.title}`);
      if (entry.detail) lines.push(entry.detail);
      if (entry.result) lines.push(`Resultado: ${entry.result}`);
      if (entry.dice?.length) lines.push(`Dados: ${entry.dice.join(', ')} · Conservado: ${entry.kept ?? '—'}`);
      lines.push('');
    });
    const text = lines.join('\n').trim();
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        textarea.remove();
        if (!copied) throw new Error('No se pudo copiar el registro');
      }
      sessionLogCopyStatus = 'Registro copiado';
    } catch (error) {
      console.error('No se pudo copiar el registro', error);
      sessionLogCopyStatus = 'No se pudo copiar';
    }
    setTimeout(() => sessionLogCopyStatus = '', 2500);
  }
  function loadSessionLog() {
    if (!sessionLogKey) return;
    try { const saved = JSON.parse(localStorage.getItem(sessionLogKey) || '[]'); sessionLog = Array.isArray(saved) ? saved.slice(0, 250) : []; } catch { sessionLog = []; }
  }
  function clearRollHistory() {
    if (!rollHistory.length) return;
    if (!window.confirm('¿Borrar todo el registro de tiradas?')) return;
    rollHistory = [];
    saveRollHistory();
  }
  function clearSessionLog() {
    const visibleEntries = sessionLog.filter(entry => $isGM || entry.playerId === $currentPlayerId);
    if (!visibleEntries.length) return;
    if (!window.confirm($isGM ? '¿Borrar todo el registro de la sesión en tu vista?' : '¿Borrar todas las entradas de tu registro personal?')) return;
    sessionLog = $isGM ? [] : sessionLog.filter(entry => entry.playerId !== $currentPlayerId);
    if (sessionLogKey) {
      try { localStorage.setItem(sessionLogKey, JSON.stringify(sessionLog)); }
      catch (error) { console.error('No se pudo limpiar el registro de sesión', error); }
    }
  }
  function resultDescription(result: string) {
    if (result === 'Éxito con consecuencia') return 'Tienes éxito en lo que intentaste, pero algo empeora o surge una complicación.';
    if (result === 'Éxito limpio' || result === 'Éxito crítico') return 'Consigues lo que intentaste sin sufrir una consecuencia adicional.';
    if (result === 'Fracaso') return 'No consigues lo que intentaste y la situación puede empeorar.';
    return '';
  }
  function getStoredCharacter(): Character {
    try {
      const raw = localStorage.getItem('mimprov-character-v1');
      if (!raw) return blankCharacter();
      const saved = JSON.parse(raw);
      return { ...blankCharacter(), ...saved, approaches: normalizeApproaches(saved.approaches) };
    } catch { return blankCharacter(); }
  }
  function saveLocalCharacter() {
    localStorage.setItem('mimprov-character-v1', JSON.stringify(character));
  }
  function loadSavedCharacters() {
    try {
      const parsed = JSON.parse(localStorage.getItem(savedCharactersKey) || '[]');
      savedCharacters = Array.isArray(parsed) ? parsed.filter((item: any) => item?.id && item?.character?.created) : [];
    } catch { savedCharacters = []; }
  }
  function persistSavedCharacters() {
    try { localStorage.setItem(savedCharactersKey, JSON.stringify(savedCharacters)); }
    catch (error) { console.error('No se pudieron guardar los personajes', error); }
  }
  function saveCharacterToLibrary() {
    if (!character.created) return;
    const savedAt = Date.now();
    const snapshot: SavedCharacter = { id: activeSavedCharacterId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: character.name || 'Sin nombre', savedAt, character: clone(character), spells: clone(playerMagicRecord?.spells || []), states: [...(visibleStates || [])] };
    const existingIndex = savedCharacters.findIndex((item) => item.id === snapshot.id);
    if (existingIndex >= 0) savedCharacters = savedCharacters.map((item, index) => index === existingIndex ? snapshot : item);
    else savedCharacters = [...savedCharacters, snapshot];
    activeSavedCharacterId = snapshot.id;
    persistSavedCharacters();
    if (OBR.isAvailable) OBR.notification.show('Personaje guardado en Mis personajes.', 'SUCCESS');
  }
  async function useSavedCharacter(saved: SavedCharacter) {
    if (!confirm(`¿Cargar a ${saved.name} como tu personaje activo? La ficha actual de esta sala será reemplazada.`)) return;
    activeSavedCharacterId = saved.id;
    character = { ...blankCharacter(), ...clone(saved.character), approaches: normalizeApproaches(saved.character.approaches) };
    playerMagicRecord = { spells: clone(saved.spells || []) };
    visibleStates = [...(saved.states || [])];
    approachDraft = { ...character.approaches };
    updateCharacter();
    editingCharacter = false;
    if (OBR.isAvailable) {
      try {
        await OBR.player.setMetadata({ [DATA_KEY]: clone(character), [PLAYER_MAGIC_KEY]: clone(playerMagicRecord) });
        const metadata = await OBR.room.getMetadata();
        await OBR.room.setMetadata({ [STATE_KEY]: { ...(metadata?.[STATE_KEY] || {}), [$currentPlayerId]: [...visibleStates] } });
      } catch (error) { console.error('No se pudo activar el personaje guardado', error); }
    }
    activeTab = 'hoja';
  }
  function deleteSavedCharacter(id: string) {
    const saved = savedCharacters.find((item) => item.id === id);
    if (!saved || !confirm(`¿Eliminar ${saved.name} de Mis personajes? Esto no elimina la ficha activa de la sala.`)) return;
    savedCharacters = savedCharacters.filter((item) => item.id !== id);
    if (activeSavedCharacterId === id) activeSavedCharacterId = null;
    persistSavedCharacters();
  }
  let saveTimer: any;
  function publishCharacter() {
    saveLocalCharacter();
    if (!OBR.isAvailable || !loaded || !$currentPlayerId || $isGM) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try { await OBR.player.setMetadata({ [DATA_KEY]: clone(character) }); }
      catch (error) { console.error('No se pudo sincronizar la ficha MIMPROV', error); }
    }, 180);
  }
  function updateCharacter() { character = clone(character); publishCharacter(); }

  async function uploadCharacterPortrait(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (!file.type.startsWith('image/')) throw new Error('Selecciona un archivo de imagen.');
      const sourceUrl = URL.createObjectURL(file);
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        image.src = sourceUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo procesar la imagen.');
      const cropSize = Math.min(image.naturalWidth, image.naturalHeight);
      const sx = (image.naturalWidth - cropSize) / 2;
      const sy = (image.naturalHeight - cropSize) / 2;
      context.drawImage(image, sx, sy, cropSize, cropSize, 0, 0, 512, 512);
      character.portrait = canvas.toDataURL('image/webp', 0.86);
      URL.revokeObjectURL(sourceUrl);
      updateCharacter();
    } catch (error) {
      console.error('No se pudo cargar el retrato del personaje', error);
      alert(error instanceof Error ? error.message : 'No se pudo procesar la imagen.');
    } finally {
      input.value = '';
    }
  }

  function removeCharacterPortrait() {
    character.portrait = '';
    updateCharacter();
  }

  function addCatalogSpell(spell: typeof MAGIC_CATALOG[number]) {
    if (!character.traits.includes('Iniciado en lo arcano')) return;
    const spells = [...(playerMagicRecord?.spells || [])];
    if (spells.some((item: any) => item.id === spell.id)) return;
    spells.push({ ...spell, price: '', status: 'accepted', source: 'catalog' });
    playerMagicRecord = { ...playerMagicRecord, spells };
    if (OBR.isAvailable) OBR.player.setMetadata({ [PLAYER_MAGIC_KEY]: playerMagicRecord }).catch((error) => console.error('No se pudo guardar el conjuro', error));
  }
  function removeCatalogSpell(spellId: string) {
    playerMagicRecord = { ...playerMagicRecord, spells: (playerMagicRecord?.spells || []).filter((spell) => !(spell.id === spellId && spell.source === 'catalog')) };
    if (selectedMagicSpellId === spellId) selectedMagicSpellId = '';
    if (OBR.isAvailable) OBR.player.setMetadata({ [PLAYER_MAGIC_KEY]: playerMagicRecord }).catch((error) => console.error('No se pudo actualizar la lista de conjuros', error));
  }
  function spellDuration(name: string) { const durations: Record<string, string> = {"Ojo del rastro":"Hasta terminar de examinar el lugar.","Visión oculta":"Mientras mantengas la mirada, hasta el final de la escena.","Lectura de vestigios":"Durante unos instantes al examinar el objeto o lugar.","Sentidos compartidos":"Unos minutos o hasta que se interrumpa el vínculo.","Voz distante":"Un único mensaje, al instante.","Lengua universal":"Hasta el final de la escena.","Eco de los ausentes":"Hasta formular tres preguntas o hasta que el eco se retire.","Manto protector":"Hasta amortiguar un peligro inmediato.","Círculo de resguardo":"Hasta el final de la escena o hasta que sea alterado.","Velo de resistencia":"Hasta el final de la escena.","Barrera arcana":"Hasta el final de la escena o hasta que sea quebrada.","Aliento vital":"Hasta recibir ayuda o sufrir un nuevo deterioro.","Manos restauradoras":"Efecto inmediato.","Purificación":"Efecto inmediato.","Restauración profunda":"Efecto inmediato.","Paso ligero":"Durante una maniobra o hasta el final de la escena.","Caída suspendida":"Hasta llegar al suelo.","Salto imposible":"Un único salto.","Umbral distante":"Un minuto.","Lumbre evocada":"Hasta una hora o hasta que se disipe.","Manos invisibles":"Hasta un minuto.","Forma prestada":"Hasta el final de la escena o hasta que se disipe.","Materia mutable":"Hasta el final de la escena; luego recupera su forma original.","Raíces apresadoras":"Hasta liberarse o terminar la escena.","Orden imperceptible":"Una única instrucción.","Dominio elemental":"Hasta el final de la escena, mientras el elemento siga al alcance.","Voluntad sometida":"Hasta el final de la escena; termina antes si el objetivo recibe daño o afronta un peligro inmediato.","Proyectil arcano":"Instantánea.","Estallido elemental":"Instantánea.","Lanza devastadora":"Instantánea.","Tormenta desatada":"Una única descarga.","Imagen fugaz":"Unos segundos.","Rostro ajeno":"Hasta el final de la escena o hasta que se disipe.","Escenario ilusorio":"Hasta el final de la escena o hasta que se disipe.","Familiar espiritual":"Hasta el final de la escena o hasta que sea dispersado.","Compañero salvaje":"Hasta el final de la escena.","Guardián espectral":"Hasta el final de la escena o hasta que sea dispersado."}; return durations[name] || 'Según la descripción del conjuro.'; }
  function magicMagnitudeLabel(magnitude: string | undefined) {
    if (magnitude === 'moderate') return 'Magia moderada';
    if (magnitude === 'extraordinary') return 'Magia extraordinaria';
    return 'Truco simple (sin éxitos adicionales)';
  }


  function exportCharacter() {
    const data = JSON.stringify({ format: 'MIMPROV-character', version: 2, character, spells: playerMagicRecord?.spells || [], states: visibleStates || [] }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (character.name || 'personaje-mimprov').trim().replace(/[^a-z0-9_-]+/gi, '-').toLowerCase() + '.json';
    link.click();
    URL.revokeObjectURL(url);
  }
  async function importCharacter(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = parsed?.format === 'MIMPROV-character' ? parsed.character : parsed;
      if (!incoming || typeof incoming !== 'object' || !incoming.approaches || !Array.isArray(incoming.traits) || !Array.isArray(incoming.inventory)) {
        throw new Error('El archivo no contiene una ficha MIMPROV válida.');
      }
      const normalizedInventory = incoming.inventory.map((item: any, index: number) => ({
        id: Number(item?.id) || Date.now() + index,
        name: String(item?.name ?? '').trim(),
        trait: String(item?.trait ?? 'Personal')
      })).filter((item: Item) => item.name);
      character = {
        ...blankCharacter(),
        ...incoming,
        approaches: normalizeApproaches(incoming.approaches),
        traits: incoming.traits.map((trait: any) => String(trait)),
        inventory: normalizedInventory,
        will: Math.max(0, Math.min(4, Number(incoming.will ?? 4))),
        maxWill: 4,
        created: true
      };
      approachDraft = { ...character.approaches };
      playerMagicRecord = { spells: Array.isArray(parsed?.spells) ? parsed.spells.filter((spell: any) => MAGIC_CATALOG.some((catalog) => catalog.id === spell.id || catalog.name === spell.name)) : [] };
      visibleStates = Array.isArray(parsed?.states) ? parsed.states.filter((state: string) => STATES.some(item => item.name === state)) : [];
      updateCharacter();
      editingCharacter = false;
      step = 0;
      if (OBR.isAvailable) {
        await OBR.player.setMetadata({ [DATA_KEY]: clone(character), [PLAYER_MAGIC_KEY]: clone(playerMagicRecord) });
        const roomMetadata = await OBR.room.getMetadata();
        const allStates = { ...(roomMetadata?.[STATE_KEY] || {}) };
        allStates[$currentPlayerId] = [...visibleStates];
        await OBR.room.setMetadata({ [STATE_KEY]: allStates });
      }
    } catch (error) {
      console.error('No se pudo importar la ficha MIMPROV', error);
      alert('No se pudo importar el archivo. Selecciona una exportación JSON de MIMPROV.');
    } finally {
      input.value = '';
    }
  }
  $: selectedMagicSpell = (playerMagicRecord?.spells || []).find((spell) => spell.id === selectedMagicSpellId);
  $: selectedApproachScore = Number(character.approaches?.[selectedApproach] || 0);
  $: selectedTraitBonus = selectedTrait && character.traits.includes(selectedTrait) ? 1 : 0;
  $: validSelectedEquipmentIds = selectedEquipmentIds.filter((id) => character.inventory?.some((item: Item) => Number(item.id) === id));
  $: selectedEquipmentBonus = validSelectedEquipmentIds.length;
  $: selectedState = activeStates.find((stateName) => {
    const state = STATES.find((item) => item.name === stateName);
    return stateName !== 'Abrumado' && !!state && (state.enfoque === selectedApproach || state.enfoque === 'Todos');
  }) || '';
  $: selectedStatePenalty = selectedState ? 1 : 0;
  $: displayedStates = [...visibleStates.filter((stateName) => stateName !== 'Incapacitado' && stateName !== 'Abrumado'), ...(activeStates.includes('Abrumado') || Number(character.will) <= 0 ? ['Abrumado'] : [])];
  $: characterApproachTotal = APPROACHES.reduce((sum, name) => sum + (Number(character.approaches?.[name]) || 0), 0);
  $: characterApproachesValid = characterApproachTotal === 4 && APPROACHES.every(name => {
    const value = Number(character.approaches?.[name]) || 0;
    const fixed = ARCHETYPES[character.archetype]?.approaches[name] || 0;
    return value >= fixed && value <= 2;
  });
  $: inventoryValid = character.traits.length === 4 && character.traits.every(trait => {
    const items = character.inventory.filter(item => item.trait === trait);
    return items.length === 3 && items.every(item => typeof item.name === 'string' && item.name.trim().length > 0);
  }) && character.inventory.filter(item => item.trait === 'Personal').every(item => typeof item.name === 'string' && item.name.trim().length > 0);
  $: helpDiceBonus = rollHelp && selectedTraitBonus > 0 ? 1 : 0;
  $: baseDicePool = selectedApproachScore + selectedTraitBonus + selectedEquipmentBonus + helpDiceBonus - selectedStatePenalty;
  $: forcedLowRoll = activeStates.includes('Abrumado') || Number(character.will) <= 0;
  $: dicePool = forcedLowRoll ? (effortDiceBonus > 0 ? 1 : 2) : baseDicePool + effortDiceBonus + (rollModifier === 'advantage' ? 1 : rollModifier === 'disadvantage' ? -1 : 0);
  $: diceNotation = forcedLowRoll ? (effortDiceBonus > 0 ? '1d6' : '2d6kl1') : dicePool <= 0 ? '2d6kl1' : `${dicePool}d6kh1`;

  async function checkDicePlusReady(): Promise<boolean> {
    const requestId = `mimprov_ready_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    return new Promise((resolve) => {
      const unsubscribe = OBR.broadcast.onMessage('dice-plus/isReady', (event) => {
        const data = event.data as any;
        if (data?.ready === true && data.requestId === requestId) {
          unsubscribe();
          resolve(true);
        }
      });
      OBR.broadcast.sendMessage('dice-plus/isReady', { requestId, timestamp: Date.now() }, { destination: 'ALL' })
        .catch(() => { unsubscribe(); resolve(false); });
      setTimeout(() => { unsubscribe(); resolve(false); }, 1500);
    });
  }

  async function sendDiceRoll(notation: string, pool: number, approach: string, effortReroll = false, retryNotation = notation, retryPool = pool, spellName = '', targetPlayerId = '', targetPlayerName = '', spellRisk = 'Ninguno') {
    if (!OBR.isAvailable || !loaded || pendingDiceRoll) return;
    dicePlusError = '';
    try {
      const rollId = `mimprov_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      pendingDiceRoll = {
        rollId, pool, notation, approach, effortReroll, retryNotation, retryPool, spellName,
        conflictActive: conflictActive || !!singleRollRisk,
        riskLevel: highestRisk(singleRollRisk?.danger || (gmTracker.conflict?.singleRollRisk?.active ? gmTracker.conflict.singleRollRisk.danger : 'Ninguno'), spellRisk), danger: highestRisk(singleRollRisk?.danger || (gmTracker.conflict?.singleRollRisk?.active ? gmTracker.conflict.singleRollRisk.danger : 'Ninguno'), spellRisk),
        singleRiskId: singleRollRisk?.id || (gmTracker.conflict?.singleRollRisk?.active ? gmTracker.conflict.singleRollRisk.id : undefined), targetPlayerId, targetPlayerName
      };
      if (singleRollRisk) visibleConflictActive = true;
      lastRoll = { dice: [], kept: 0, pool, result: effortReroll ? 'Repitiendo todos los dados…' : 'Tirando en Dice+…', critical: false, notation };
      await OBR.broadcast.sendMessage('dice-plus/roll-request', {
        rollId,
        playerId: await OBR.player.getId(),
        playerName: targetPlayerName || await OBR.player.getName(),
        rollTarget: 'everyone',
        diceNotation: notation + ' # MIMPROV',
        showResults: false,
        timestamp: Date.now(),
        source: DICE_PLUS_SOURCE
      }, { destination: 'ALL' });
      setTimeout(() => {
        if (pendingDiceRoll?.rollId === rollId) {
          pendingDiceRoll = null;
          dicePlusError = 'Dice+ no respondió a la tirada. Comprueba que esté instalado y activo en esta sala.';
        }
      }, 12000);
    } catch (error) {
      console.error('No se pudo enviar la tirada a Dice+', error);
      pendingDiceRoll = null;
      const detail = error instanceof Error
        ? `${error.name}: ${error.message}`
        : (() => { try { return JSON.stringify(error); } catch { return String(error ?? 'Error desconocido'); } })();
      dicePlusError = `[MIMPROV 1.3.7] Error al enviar la solicitud a Dice+: ${detail || 'sin detalle'}.`;
    }
  }

  function updateGmSheetResources(will: number, effortCoins: number) {
    if (!$isGM || !selectedPlayerId) return;
    const tracker = playerTracker(selectedPlayerId);
    tracker.will = Math.max(0, Math.min(4, Math.floor(Number(will) || 0)));
    tracker.effortCoins = Math.max(0, Math.min(3, Math.floor(Number(effortCoins) || 0)));
    saveGmTracker();
    OBR.broadcast.sendMessage(RESOURCE_UPDATE_CHANNEL, { playerId: selectedPlayerId, will: tracker.will, effortCoins: tracker.effortCoins }, { destination: 'ALL' })
      .catch((error) => console.error('No se pudieron enviar los recursos a la ficha del jugador', error));
  }

  function adjustGmSheetWill(delta: number) {
    if (![-1, 1].includes(delta) || !gmSheetCharacter) return;
    updateGmSheetResources(Number(gmSheetCharacter.will || 0) + delta, gmSheetEffortCoins);
  }

  function adjustGmSheetEffort(delta: number) {
    if (![-1, 1].includes(delta) || !gmSheetCharacter) return;
    const refund = gmSheetEffortBonus > 0 ? 1 : 0;
    gmSheetEffortBonus = 0;
    updateGmSheetResources(gmSheetCharacter.will, gmSheetEffortCoins + delta + refund);
  }

  async function rollGmSheetDice() {
    if (!$isGM || !selectedPlayer || !gmSheetCharacter || !gmSheetApproach || pendingDiceRoll) return;
    if (gmSheetSelectedSpell && !gmSheetTrait) { gmSheetError = 'Selecciona un Rasgo para lanzar este conjuro.'; return; }
    const approachScore = Number(gmSheetCharacter.approaches?.[gmSheetApproach] || 0);
    const traitBonus = gmSheetTrait && gmSheetCharacter.traits.includes(gmSheetTrait) ? 1 : 0;
    const pool = gmSheetForcedLow ? (gmSheetEffortBonus > 0 ? 1 : 2) : Math.max(0, approachScore + traitBonus + gmSheetSelectedEquipment.length + (gmSheetModifier === 'advantage' ? 1 : gmSheetModifier === 'disadvantage' ? -1 : 0) - gmSheetStatePenalty + gmSheetEffortBonus);
    const notation = gmSheetForcedLow ? (gmSheetEffortBonus > 0 ? '1d6' : '2d6kl1') : pool <= 0 ? '2d6kl1' : `${pool}d6kh1`;
    const retryPool = approachScore + traitBonus + gmSheetSelectedEquipment.length + gmSheetEffortBonus + (gmSheetModifier === 'advantage' ? 1 : 0);
    const retryNotation = gmSheetForcedLow ? '2d6kl1' : retryPool <= 0 ? '2d6kl1' : `${retryPool}d6kh1`;
    gmSheetError = '';
    await sendDiceRoll(notation, pool, gmSheetApproach, false, retryNotation, retryPool, gmSheetSelectedSpell?.name || '', selectedPlayer.id, gmSheetCharacter.name || selectedPlayer.name, gmSheetSelectedSpell ? spellRiskLevel(gmSheetSelectedSpell) : 'Ninguno');
    gmSheetEffortBonus = 0;
  }

  async function spendGmSheetEffort(mode: 'extra-die' | 'reroll') {
    if (!$isGM || pendingDiceRoll || !selectedPlayerId || !gmSheetCharacter) return;
    if (mode === 'extra-die' && gmSheetEffortBonus > 0) {
      gmSheetEffortBonus = 0;
      updateGmSheetResources(gmSheetCharacter.will, gmSheetEffortCoins + 1);
      return;
    }
    if (gmSheetEffortCoins <= 0) return;
    const approach = mode === 'reroll' ? (gmSheetLastRoll?.approach || gmSheetApproach) : gmSheetApproach;
    const state = STATES.find((item) => item.enfoque === approach)?.name;
    if (!state || gmSheetStates.includes(state)) { gmSheetError = 'No puedes gastar una moneda en un Enfoque que ya tiene un Estado asociado.'; return; }
    updateGmSheetResources(gmSheetCharacter.will, gmSheetEffortCoins - 1);
    if (mode === 'extra-die') { gmSheetEffortBonus = 1; gmSheetError = ''; return; }
    if (!gmSheetLastRoll?.retryNotation || !Number.isFinite(gmSheetLastRoll.retryPool)) return;
    await sendDiceRoll(gmSheetLastRoll.retryNotation, gmSheetLastRoll.retryPool, approach, true, gmSheetLastRoll.retryNotation, gmSheetLastRoll.retryPool, '', selectedPlayer.id, gmSheetCharacter.name || selectedPlayer.name, gmSheetLastRoll.riskLevel || 'Ninguno');
  }

  async function rollDice() {
    pendingRerollWillRecovery = 0;
    if (!sheetApproachSelected || !selectedApproach) return;
    if (selectedMagicSpell && !selectedTrait) {
      dicePlusError = 'Selecciona un Rasgo para lanzar este conjuro.';
      return;
    }
    if (!OBR.isAvailable || !loaded) {
      dicePlusError = 'Esta tirada necesita Owlbear Rodeo y la extensión Dice+.';
      return;
    }
    if (pendingDiceRoll) return;
    // La moneda de esfuerzo repite ignorando penalizaciones por Estados y Desventaja; conserva Ventaja si estaba activa.
    const retryPool = selectedApproachScore + selectedTraitBonus + selectedEquipmentBonus + helpDiceBonus + effortDiceBonus + (rollModifier === 'advantage' ? 1 : 0);
    const retryNotation = forcedLowRoll ? '2d6kl1' : retryPool <= 0 ? '2d6kl1' : `${retryPool}d6kh1`;
    await sendDiceRoll(diceNotation, dicePool, selectedApproach, false, retryNotation, retryPool, selectedMagicSpell?.name || '', '', '', selectedMagicSpell ? spellRiskLevel(selectedMagicSpell) : 'Ninguno');
    effortDiceBonus = 0;
  }

  function effortStateForApproach(approach: string) {
    return STATES.find((state) => state.enfoque === approach)?.name || '';
  }

  function applyEffortState(approach: string) {
    const stateName = effortStateForApproach(approach);
    if (!stateName || visibleStates.includes(stateName)) return false;
    visibleStates = [...visibleStates, stateName];
    appendSessionLog({ type: 'effort-state', title: 'Estado adquirido', detail: `Al repetir todos los dados con una moneda de esfuerzo adquiriste «${stateName}».`, timestamp: Date.now() });
    OBR.broadcast.sendMessage(EFFORT_STATE_REQUEST_CHANNEL, { playerId: $currentPlayerId, approach, stateName }, { destination: 'ALL' })
      .catch((error) => console.error('No se pudo comunicar el Estado adquirido al narrador', error));
    return true;
  }

  async function spendEffort(mode: 'extra-die' | 'reroll') {
    if (pendingDiceRoll) return false;

    // Saldo privado del jugador, persistido en su navegador.
    if (mode === 'extra-die' && effortDiceBonus > 0) {
      effortDiceBonus = 0;
      visibleEffortCoins = Math.min(3, visibleEffortCoins + 1);
      localStorage.setItem(effortCoinsStorageKey, String(visibleEffortCoins));
      if (OBR.isAvailable) OBR.broadcast.sendMessage(PLAYER_RESOURCE_SYNC_CHANNEL, { playerId: $currentPlayerId, will: character.will, effortCoins: visibleEffortCoins }, { destination: 'ALL' }).catch((error) => console.error('No se pudo sincronizar el saldo de esfuerzo', error));
      appendSessionLog({ type: 'effort-cancelled', title: 'Uso de moneda cancelado', detail: 'Cancelaste el dado adicional y devolviste la moneda de esfuerzo.', timestamp: Date.now() });
      dicePlusError = '';
      return true;
    }

    const effortApproach = mode === 'reroll' ? (lastRoll?.approach || selectedApproach) : selectedApproach;
    const effortState = effortStateForApproach(effortApproach);
    if (!effortState || visibleStates.includes(effortState)) {
      dicePlusError = 'No puedes gastar una moneda en un Enfoque que ya tiene un Estado asociado.';
      return false;
    }
    if (visibleEffortCoins <= 0) return false;
    if (mode === 'reroll' && (!lastRoll || !lastRoll.retryNotation || !Number.isFinite(lastRoll.retryPool))) return false;
    visibleEffortCoins = Math.max(0, visibleEffortCoins - 1);
    localStorage.setItem(effortCoinsStorageKey, String(visibleEffortCoins));
    if (OBR.isAvailable) OBR.broadcast.sendMessage(PLAYER_RESOURCE_SYNC_CHANNEL, { playerId: $currentPlayerId, will: character.will, effortCoins: visibleEffortCoins }, { destination: 'ALL' }).catch((error) => console.error('No se pudo sincronizar el saldo de esfuerzo', error));
    appendSessionLog({ type: 'effort-spent', title: 'Moneda de esfuerzo gastada', detail: mode === 'reroll' ? 'Gastaste 1 moneda para repetir la tirada.' : 'Gastaste 1 moneda para añadir 1d6.', timestamp: Date.now() });
    if (mode === 'extra-die') { effortDiceBonus = 1; dicePlusError = ''; }
    else if (lastRoll) {
      dicePlusError = '';
      await sendDiceRoll(lastRoll.retryNotation!, lastRoll.retryPool!, lastRoll.approach || selectedApproach, true, lastRoll.retryNotation!, lastRoll.retryPool!, '', '', '', lastRoll.riskLevel || 'Ninguno');
      if (pendingDiceRoll) applyEffortState(lastRoll.approach || selectedApproach);
    }
    return true;
  }

  function applyConflictFailure(active: boolean, danger: string) {
    if (!active) return 0;
    const willLoss: Record<string, number> = { Bajo: 1, Medio: 2, Alto: 3 };
    const requestedLoss = willLoss[danger] ?? 1;
    const actualLoss = Math.min(Number(character.will) || 0, requestedLoss);
    if (actualLoss > 0) adjustWill(-actualLoss);
    return actualLoss;
  }

  function showRollNotification(result: string, rollId = '') {
    if (rollId && rollId === lastDisplayedRollNoticeId) return;
    if (rollId) lastDisplayedRollNoticeId = rollId;
    const type = result === 'Fracaso' ? 'failure' : result === 'Éxito con consecuencia' ? 'consequence' : 'success';
    const text = type === 'failure' ? '¡FALLO!' : type === 'consequence' ? '¡ÉXITO CON CONSECUENCIA!' : '¡ÉXITO!';
    rollToast = { text, type };
    if (rollToastTimer) clearTimeout(rollToastTimer);
    rollToastTimer = setTimeout(() => { rollToast = null; rollToastTimer = null; }, 3500);
  }

  function handleDicePlusResult(event: any) {
    const data = event.data as any;
    if (!pendingDiceRoll || data?.rollId !== pendingDiceRoll.rollId || !data.result) return;
    const roll = { ...pendingDiceRoll };
    const dice = (data.result.groups || []).flatMap((group: any) =>
      (group.dice || []).map((die: any) => Number(die.value)).filter((value: number) => Number.isFinite(value))
    );
    const keptDice = (data.result.groups || []).flatMap((group: any) =>
      (group.dice || []).filter((die: any) => die.kept !== false).map((die: any) => Number(die.value)).filter((value: number) => Number.isFinite(value))
    );
    const kept = keptDice.length ? (roll.notation.includes('kl1') ? Math.min(...keptDice) : Math.max(...keptDice)) : Number(data.result.totalValue);
    const critical = dice.filter((value: number) => value === 6).length >= 2;
    const failed = kept <= 4;
    const result = failed ? 'Fracaso' : kept === 5 ? 'Éxito con consecuencia' : 'Éxito limpio';
    const finalResult = critical ? 'Éxito crítico' : result;
    if (roll.targetPlayerId) {
      gmSheetLastRoll = { dice, kept, pool: roll.pool, result: finalResult, critical, notation: roll.notation, summary: data.result.rollSummary, approach: roll.approach, retryNotation: roll.retryNotation, retryPool: roll.retryPool, riskLevel: roll.riskLevel };
      const tracker = playerTracker(roll.targetPlayerId);
      const target = partyMembers.find((player) => player.id === roll.targetPlayerId);
      const currentWill = Number(tracker.will ?? getPlayerCharacter(target)?.will ?? 0);
      const requestedRiskLoss = failed ? Math.min(currentWill, riskValue(roll.riskLevel)) : 0;
      const nextWill = Math.max(0, Math.min(4, currentWill - requestedRiskLoss + (critical ? 1 : 0)));
      const currentCoins = Number(tracker.effortCoins ?? 3);
      tracker.will = nextWill;
      if (roll.singleRiskId && gmTracker.conflict?.singleRollRisk?.id === roll.singleRiskId) { gmTracker.conflict.singleRollRisk.active = false; }
      saveGmTracker();
      OBR.broadcast.sendMessage(RESOURCE_UPDATE_CHANNEL, { playerId: roll.targetPlayerId, will: nextWill, effortCoins: currentCoins }, { destination: 'ALL' }).catch((error) => console.error('No se pudieron sincronizar los recursos tras la tirada del narrador', error));
      appendSessionLog({ id: roll.rollId, playerId: roll.targetPlayerId, playerName: roll.targetPlayerName || 'Personaje', type: 'roll', title: roll.effortReroll ? 'Repetición con moneda de esfuerzo' : 'Tirada del narrador', detail: `${roll.approach || 'Enfoque'} · ${roll.notation}`, result: finalResult, dice, kept, timestamp: Date.now() });
      pendingDiceRoll = null;
      gmSheetError = failed && requestedRiskLoss > 0 ? `Riesgo ${roll.riskLevel}: ${requestedRiskLoss} Voluntad perdida.` : '';
      showRollNotification(finalResult, roll.rollId);
      OBR.broadcast.sendMessage(ROLL_NOTICE_CHANNEL, { rollId: roll.rollId, result: finalResult }, { destination: 'ALL' }).catch((error) => console.error('No se pudo anunciar el resultado de la tirada', error));
      return;
    }
    lastRoll = {
      dice, kept, pool: roll.pool,
      result: finalResult,
      critical, notation: roll.notation, summary: data.result.rollSummary, approach: roll.approach,
      retryNotation: roll.retryNotation, retryPool: roll.retryPool, riskLevel: roll.riskLevel
    };
    appendSessionLog({ id: roll.rollId, type: 'roll', title: roll.effortReroll ? 'Repetición con moneda de esfuerzo' : 'Tirada', detail: `${roll.approach || 'Enfoque'} · ${roll.notation}`, result: finalResult, dice, kept, timestamp: Date.now() });
    // El riesgo reduce Voluntad cuando la tirada fracasa.
    const requestedRiskLoss = failed ? Math.min(Number(character.will || 0), riskValue(roll.riskLevel)) : 0;
    if (requestedRiskLoss > 0) { adjustWill(-requestedRiskLoss); appendSessionLog({ type: 'will-lost', title: 'Voluntad perdida por riesgo', detail: `Riesgo ${roll.riskLevel}: perdiste ${requestedRiskLoss} Voluntad.`, timestamp: Date.now() }); }
    dicePlusError = failed && requestedRiskLoss > 0 ? `Riesgo ${roll.riskLevel}: pierdes ${requestedRiskLoss} Voluntad.` : '';
    pendingDiceRoll = null;
    if (roll.singleRiskId) {
      visibleConflictActive = false;
      OBR.broadcast.sendMessage(CONFLICT_ROLL_CHANNEL, { rollId: roll.rollId, riskId: roll.singleRiskId, playerId: $currentPlayerId }, { destination: 'ALL' }).catch((error) => console.error('No se pudo cerrar la tirada con riesgo', error));
    }
    resetSheetRollSelection();
    showRollNotification(finalResult, roll.rollId);
    OBR.broadcast.sendMessage(ROLL_NOTICE_CHANNEL, { rollId: roll.rollId, result: finalResult }, { destination: 'ALL' }).catch((error) => console.error('No se pudo anunciar el resultado de la tirada', error));
    OBR.room.setMetadata({ [ROLL_NOTICE_KEY]: { rollId: roll.rollId, result: finalResult, timestamp: Date.now() } }).catch((error) => console.error('No se pudo sincronizar el aviso de resultado mediante la sala', error));
    OBR.broadcast.sendMessage(CONFLICT_ROLL_CHANNEL, { rollId: roll.rollId, playerId: $currentPlayerId }, { destination: 'ALL' }).catch((error) => console.error('No se pudo registrar la tirada del conflicto', error));

    if (critical) {
      adjustWill(1);
      appendSessionLog({ type: 'will-gained', title: 'Voluntad recuperada', detail: 'Éxito crítico: +1 Voluntad.', timestamp: Date.now() });
      return;
    }
    if (!failed || roll.effortReroll) return;
  }

  function handleDicePlusError(event: any) {
    const data = event.data as any;
    if (!pendingDiceRoll || data?.rollId !== pendingDiceRoll.rollId) return;
    dicePlusError = `Dice+ no pudo realizar la tirada: ${data.error || 'error desconocido'}`;
    pendingDiceRoll = null;
    visibleConflictActive = false;
  }

  onMount(() => {
    character = getStoredCharacter();
    if (OBR.isAvailable) {
      OBR.onReady(async () => {
        try {
          const role = await OBR.player.getRole();
          const roomId = OBR.room.id || 'default';
          const playerId = await OBR.player.getId();
          rollHistoryKey = `mimprov-roll-history-v1-${roomId}-${playerId}`;
          effortCoinsStorageKey = `mimprov-effort-coins-v1-${roomId}-${playerId}`;
          const savedEffortCoins = localStorage.getItem(effortCoinsStorageKey);
          visibleEffortCoins = savedEffortCoins === null ? 3 : Math.max(0, Math.min(3, Number(savedEffortCoins) || 0));
          sessionLogKey = `mimprov-session-log-v1-${roomId}-${playerId}`;
          loadSessionLog();
          playerNotesStorageKey = `mimprov-player-notes-v1-${roomId}-${playerId}`;
          loadRollHistory();
          const savedNotes = localStorage.getItem(playerNotesStorageKey);
          if (savedNotes !== null) playerNotes = savedNotes;
          const syncCityMap = (metadata: any) => { cityMapShared = metadata?.[CITY_MAP_KEY]?.shared === true; };
          syncCityMap(await OBR.room.getMetadata());
          OBR.room.onMetadataChange(syncCityMap);
          const syncSharedNpcs = (metadata: any) => syncSharedGmNpcs(metadata);
          syncSharedNpcs(await OBR.room.getMetadata());
          OBR.room.onMetadataChange(syncSharedNpcs);
          const syncGenre = (metadata: any) => { const genre = metadata?.[GENRE_KEY]; selectedGenre = GENRES.some(item => item.id === genre) ? genre : 'fantasy'; };
          syncGenre(await OBR.room.getMetadata());
          OBR.room.onMetadataChange(syncGenre);
          const syncSession = (metadata: any) => { sessionStarted = metadata?.[SESSION_KEY]?.active === true; };
          const syncRollNotice = (metadata: any, initial = false) => {
            const notice = metadata?.[ROLL_NOTICE_KEY];
            if (!notice?.rollId || !notice?.result || notice.rollId === lastDisplayedRollNoticeId) return;
            if (initial) {
              lastDisplayedRollNoticeId = String(notice.rollId);
              return;
            }
            showRollNotification(String(notice.result), String(notice.rollId));
          };
          syncRollNotice(await OBR.room.getMetadata(), true);
          OBR.room.onMetadataChange((metadata) => syncRollNotice(metadata));
          syncSession(await OBR.room.getMetadata());
          OBR.room.onMetadataChange(syncSession);
          const syncConflict = (metadata: any) => {
            const conflict = metadata?.[CONFLICT_KEY] || {};
            const conflictIsActive = conflict.active === true && (!Array.isArray(conflict.participantIds) || conflict.participantIds.includes(playerId)) && !(conflict.exemptIds || []).includes(playerId);
            visibleConflictActive = conflictIsActive || conflict.singleRollRisk?.active === true;
          };
          syncConflict(await OBR.room.getMetadata());
          OBR.room.onMetadataChange(syncConflict);
          OBR.broadcast.onMessage(CONFLICT_SYNC_CHANNEL, async (event) => {
            try {
              const party = await OBR.party.getPlayers();
              const sender = party.find((p: any) => p.connectionId === event.connectionId);
              if (!sender || sender.role !== 'GM') return;
              syncConflict({ [CONFLICT_KEY]: event.data });
            } catch (error) {
              console.error('No se pudo sincronizar el estado del conflicto', error);
            }
          });
          if (role === 'PLAYER') {
            const metadata = await OBR.player.getMetadata();
            if (typeof metadata[PLAYER_NOTES_KEY] === 'string') {
              playerNotes = metadata[PLAYER_NOTES_KEY] as string;
              if (playerNotesStorageKey) localStorage.setItem(playerNotesStorageKey, playerNotes);
            }
            if (metadata[DATA_KEY]) {
              const incoming = metadata[DATA_KEY] as Character;
              character = { ...blankCharacter(), ...incoming, approaches: normalizeApproaches(incoming.approaches) };
              saveLocalCharacter();
            } else if (character.created) {
              await OBR.player.setMetadata({ [DATA_KEY]: clone(character) });
            }
          }
          if (role === 'PLAYER') {
            // Las fichas incompletas se reinician para que el arquetipo siempre se elija explícitamente.
            if (!character.created) {
              step = 0;
              character = blankCharacter();
              approachDraft = { Tenacidad: 0, Disciplina: 0, Instinto: 0, Ingenio: 0 };
              localStorage.removeItem('mimprov-character-v1');
              await OBR.player.setMetadata({ [DATA_KEY]: clone(character), [PLAYER_MAGIC_KEY]: { spells: [] } });
              playerMagicRecord = { spells: [] };
            }
            const savedMagic = (await OBR.player.getMetadata())?.[PLAYER_MAGIC_KEY] || { spells: [] };
            const savedActiveStates = (await OBR.player.getMetadata())?.[ACTIVE_STATES_KEY]
              ?? JSON.parse(localStorage.getItem(`${ACTIVE_STATES_KEY}-${$currentPlayerId}`) || '[]');
            activeStates = Array.isArray(savedActiveStates) ? savedActiveStates.filter((name: string) => STATES.some((state) => state.name === name)) : [];
            const savedEquipment = (await OBR.player.getMetadata())?.[SELECTED_EQUIPMENT_KEY]
              ?? JSON.parse(localStorage.getItem(`${SELECTED_EQUIPMENT_KEY}-${$currentPlayerId}`) || '[]');
            selectedEquipmentIds = Array.isArray(savedEquipment) ? savedEquipment.map(Number).filter((id: number) => character.inventory.some((item: Item) => Number(item.id) === id)) : [];
             playerMagicRecord = { spells: (savedMagic.spells || []).filter((spell: any) => MAGIC_CATALOG.some((catalog) => catalog.id === spell.id || catalog.name === spell.name)) };
            const syncStates = (metadata: any) => {
              magicEnabled = metadata?.[MAGIC_ENABLED_KEY] !== false;
              if (role === 'PLAYER' && !magicEnabled && character.traits.includes('Iniciado en lo arcano')) {
                character.traits = character.traits.filter((trait: string) => trait !== 'Iniciado en lo arcano');
                playerMagicRecord = { spells: [] };
                selectedMagicSpellId = '';
                updateCharacter();
                OBR.player.setMetadata({ [PLAYER_MAGIC_KEY]: { spells: [] } }).catch((error) => console.error('No se pudo limpiar la magia de la ficha', error));
              }
              const allStates = metadata?.[STATE_KEY] || {};
              visibleStates = Array.isArray(allStates[$currentPlayerId]) ? allStates[$currentPlayerId].filter((stateName: string) => stateName !== 'Incapacitado' && stateName !== 'Abrumado').map((stateName: string) => stateName === 'Deprimido' ? 'Debilitado' : stateName) : [];
              const conflict = metadata?.[CONFLICT_KEY] || {};
              conflictActive = conflict.active === true && (!Array.isArray(conflict.participantIds) || conflict.participantIds.includes($currentPlayerId)) && !(conflict.exemptIds || []).includes($currentPlayerId);
              conflictDanger = ['Bajo', 'Medio', 'Alto'].includes(conflict.danger) ? conflict.danger : 'Bajo';
              singleRollRisk = conflict.singleRollRisk?.active === true && typeof conflict.singleRollRisk.id === 'string'
                ? { id: conflict.singleRollRisk.id, danger: ['Bajo', 'Medio', 'Alto'].includes(conflict.singleRollRisk.danger) ? conflict.singleRollRisk.danger : conflictDanger }
                : null;
              visibleConflictActive = conflictActive || singleRollRisk !== null;
              const modifiers = metadata?.[ROLL_MODIFIER_KEY] || {};
              rollModifier = ['advantage', 'disadvantage'].includes(modifiers[$currentPlayerId]) ? modifiers[$currentPlayerId] : 'normal';
              const willUpdates = metadata?.[WILL_SYNC_KEY] || {};
              const willUpdate = willUpdates[$currentPlayerId];
              if (willUpdate && Number.isFinite(Number(willUpdate.value)) && willUpdate.requestId !== lastWillSyncRequestId) {
                lastWillSyncRequestId = willUpdate.requestId;
                character = { ...character, will: Math.max(0, Math.min(Number(character.maxWill) || 4, Number(willUpdate.value))) };
                updateCharacter();
              }
            };
            syncStates(await OBR.room.getMetadata());
            OBR.room.onMetadataChange(syncStates);
            OBR.broadcast.onMessage(STATE_SYNC_CHANNEL, (event) => {
              const update = event.data as any;
              if (update?.states && $currentPlayerId in update.states) {
                const nextStates = update.states[$currentPlayerId];
                visibleStates = Array.isArray(nextStates) ? nextStates.filter((stateName: string) => stateName !== 'Incapacitado' && stateName !== 'Abrumado').map((stateName: string) => stateName === 'Deprimido' ? 'Debilitado' : stateName) : [];
              }
              if (update?.rollModifiers && $currentPlayerId in update.rollModifiers) rollModifier = ['advantage', 'disadvantage'].includes(update.rollModifiers[$currentPlayerId]) ? update.rollModifiers[$currentPlayerId] : 'normal';
            });
            OBR.broadcast.onMessage(ROLL_MODIFIER_SYNC_CHANNEL, (event) => {
              const update = event.data as any;
              if (update?.playerId === $currentPlayerId && ['normal', 'advantage', 'disadvantage'].includes(update.modifier)) rollModifier = update.modifier;
            });
          }
          OBR.broadcast.onMessage(EFFORT_STATE_REQUEST_CHANNEL, async (event) => {
            if (role !== 'GM') return;
            const data = event.data as any;
            const expectedState = STATES.find((state) => state.enfoque === data?.approach)?.name;
            if (!data?.playerId || !expectedState || data.stateName !== expectedState) return;
            try {
              const party = await OBR.party.getPlayers();
              const sender = party.find((player: any) => player.connectionId === event.connectionId);
              if (!sender || sender.role !== 'PLAYER' || sender.id !== data.playerId) return;
              const tracker = playerTracker(sender.id);
              if (tracker.states.includes(expectedState)) return;
              tracker.states = [...tracker.states, expectedState];
              const playerName = getPlayerCharacter(sender)?.name || sender.name || 'Jugador';
              appendSessionLog({ playerId: sender.id, playerName, type: 'gm-state', title: 'Estado adquirido', detail: `El jugador adquirió «${expectedState}» al repetir todos los dados con una moneda de esfuerzo.` });
              await saveGmTracker();
            } catch (error) {
              console.error('No se pudo registrar el Estado adquirido por una moneda de esfuerzo', error);
            }
          });
          OBR.broadcast.onMessage(SESSION_LOG_CHANNEL, async (event) => {
            const data = event.data as any;
            if (!data?.id || !data?.playerId) return;
            // El aviso visual no debe depender de que Owlbear pueda resolver
            // connectionId: esa comprobación puede fallar aunque el mensaje sí llegue.
            // La validación de identidad se mantiene para guardar el registro compartido.
            if (role === 'GM' && data.type === 'roll' && data.result) {
              showRollNotification(String(data.result), String(data.id));
            }
            try {
              const party = await OBR.party.getPlayers();
              const sender = party.find((player: any) => player.connectionId === event.connectionId);
              if (!sender) return;
              if (role === 'GM') {
                if (sender.role !== 'PLAYER' || sender.id !== data.playerId) return;
              } else if (sender.role !== 'GM' || data.playerId !== $currentPlayerId) return;
              appendSessionLog({ ...data, playerName: sender.role === 'GM' ? data.playerName : (sender.name || data.playerName) }, false);
            } catch (error) { console.error('No se pudo recibir el registro de sesión', error); }
          });
          OBR.broadcast.onMessage(CONFLICT_ROLL_CHANNEL, async (event) => {
            if (role !== 'GM') return;
            const data = event.data as any;
            if (!data?.rollId || !data?.playerId) return;
            try {
              const party = await OBR.party.getPlayers();
              const sender = party.find((player: any) => player.connectionId === event.connectionId);
              if (!sender || sender.role !== 'PLAYER' || sender.id !== data.playerId) return;
              const conflict = gmTracker.conflict;
              if (data.riskId && conflict?.singleRollRisk?.active === true && conflict.singleRollRisk.id === data.riskId) {
                conflict.singleRollRisk = { ...conflict.singleRollRisk, active: false };
                saveGmTracker();
              }
              saveGmTracker();
            } catch (error) {
              console.error('No se pudo registrar la tirada con riesgo del conflicto', error);
            }
          });
          OBR.broadcast.onMessage(WILL_ADJUST_CHANNEL, async (event) => {
            if (role !== 'PLAYER') return;
            const data = event.data as any;
            if (data?.playerId !== $currentPlayerId || ![-1, 1].includes(data.delta)) return;
            try {
              const party = await OBR.party.getPlayers();
              const sender = party.find((player: any) => player.connectionId === event.connectionId);
              if (!sender || sender.role !== 'GM') return;
              const maximum = Math.max(1, Number(character.maxWill) || 4);
              character = { ...character, will: Math.max(0, Math.min(maximum, Number.isFinite(Number(data.targetWill)) ? Number(data.targetWill) : (Number(character.will) || 0) + data.delta)) };
              updateCharacter();
            } catch (error) {
              console.error('No se pudo ajustar la Voluntad', error);
            }
          });
          OBR.broadcast.onMessage(PLAYER_RESOURCE_SYNC_CHANNEL, async (event) => {
            if (role !== 'GM') return;
            const data = event.data as any;
            if (!data?.playerId || !Number.isFinite(Number(data.effortCoins))) return;
            try {
              const party = await OBR.party.getPlayers();
              const sender = party.find((player: any) => player.connectionId === event.connectionId);
              if (!sender || sender.role !== 'PLAYER' || sender.id !== data.playerId) return;
              const tracker = playerTracker(sender.id);
              tracker.effortCoins = Math.max(0, Math.min(3, Math.floor(Number(data.effortCoins))));
              if (Number.isFinite(Number(data.will))) tracker.will = Math.max(0, Math.min(4, Math.floor(Number(data.will))));
              saveGmTracker();
            } catch (error) { console.error('No se pudo sincronizar el saldo de esfuerzo del jugador', error); }
          });
          OBR.broadcast.onMessage(RESOURCE_UPDATE_CHANNEL, async (event) => {
            if (role !== 'PLAYER') return;
            const data = event.data as any;
            if (data?.playerId !== $currentPlayerId) return;
            try {
              const party = await OBR.party.getPlayers();
              const sender = party.find((player: any) => player.connectionId === event.connectionId);
              if (!sender || sender.role !== 'GM') return;
              const will = Math.max(0, Math.floor(Number(data.will) || 0));
              character = { ...character, will };
              if (Number.isFinite(Number(data.effortCoins))) {
                visibleEffortCoins = Math.max(0, Math.min(3, Math.floor(Number(data.effortCoins))));
                localStorage.setItem(effortCoinsStorageKey, String(visibleEffortCoins));
              }
              updateCharacter();
            } catch (error) {
              console.error('No se pudieron actualizar los recursos desde el narrador', error);
            }
          });
          OBR.broadcast.onMessage(SESSION_RESET_CHANNEL, async (event) => {
            if (role !== 'PLAYER' || (event.data as any)?.action !== 'RESET_SESSION') return;
            try {
              const party = await OBR.party.getPlayers();
              const sender = party.find((player: any) => player.connectionId === event.connectionId);
              if (!sender || sender.role !== 'GM') return;
              character = { ...character, will: Math.max(1, Number(character.maxWill) || 4), maxWill: 4 };
              visibleStates = [];
              resetSheetRollSelection();
              pendingRerollWillRecovery = 0;
              pendingDiceRoll = null;
              updateCharacter();
            } catch (error) {
              console.error('No se pudo restablecer la ficha al iniciar la sesión', error);
            }
          });
          OBR.broadcast.onMessage(DELETE_CHARACTER_CHANNEL, async (event) => {
            const data = event.data as any;
            if (!data) return;
            if (role === 'GM' && data.action === 'PLAYER_DELETE_REQUEST' && data.playerId) {
              try {
                const party = await OBR.party.getPlayers();
                const sender = party.find((p: any) => p.connectionId === event.connectionId);
                if (sender && sender.role === 'PLAYER' && sender.id === data.playerId) {
                  await deletePlayerCharacter(sender, true);
                }
              } catch (error) {
                console.error('No se pudo procesar la solicitud de eliminación', error);
              }
              return;
            }
            if (data.action !== 'DELETE_CHARACTER' || data.playerId !== $currentPlayerId) return;
            try {
              const party = await OBR.party.getPlayers();
              const sender = party.find((p: any) => p.connectionId === event.connectionId);
              if (!sender || sender.role !== 'GM') return;
              character = blankCharacter();
              editingCharacter = false;
              step = 0;
              localStorage.removeItem('mimprov-character-v1');
              await OBR.player.setMetadata({ [DATA_KEY]: clone(character), [PLAYER_MAGIC_KEY]: { spells: [] } });
              playerMagicRecord = { spells: [] };
            } catch (error) {
              console.error('No se pudo borrar la ficha del personaje', error);
            }
          });
                    OBR.broadcast.onMessage(ROLL_NOTICE_CHANNEL, (event) => {
            const notice = event.data as any;
            if (!notice?.rollId || !notice?.result) return;
            showRollNotification(String(notice.result), String(notice.rollId));
          });
          OBR.broadcast.onMessage(`${DICE_PLUS_SOURCE}/roll-result`, handleDicePlusResult);
          OBR.broadcast.onMessage(`${DICE_PLUS_SOURCE}/roll-error`, handleDicePlusError);
          loaded = true;
        } catch (error) {
          console.error('Error al cargar la ficha MIMPROV', error);
          loaded = true;
        }
      });
    } else {
      const savedEffortCoins = localStorage.getItem(effortCoinsStorageKey);
      visibleEffortCoins = savedEffortCoins === null ? 3 : Math.max(0, Math.min(3, Number(savedEffortCoins) || 0));
      loaded = true;
    }
    if (OBR.isAvailable) {
      OBR.onReady(() => { loadGmTracker(); gmLoaded = true; });
    } else {
      loadGmTracker(); gmLoaded = true;
    }
  });

  function createGmNpc(genre: GmNpcGenre, selectedGender: GmNpcNameGender = 'masculine'): GmNpc {
    const appearanceGender: AppearanceGender = selectedGender === 'feminine' ? 'female' : 'male';
    const age = APPEARANCE_AGES[Math.floor(Math.random() * APPEARANCE_AGES.length)].value;
    return {
      genre,
      name: getRandomGmNpcName(genre, selectedGender),
      appearance: getRandomAppearance(age, appearanceGender),
      personality: getRandomGmNpcPersonality(genre),
      nameGender: selectedGender,
      appearanceAge: age,
      appearanceGender
    };
  }


  let gmNpcShareBusy = false;

  function updateGmNpc() {
    gmNpcCharacters = [...gmNpcCharacters];
    saveGmNpcCharacters();
  }

  async function saveCurrentGmNpc() {
    if (!$isGM || !OBR.isAvailable || gmNpcShareBusy) return;
    const npc = gmNpcCharacters[0];
    if (!npc?.name?.trim() || !npc.appearance?.trim() || !npc.personality?.trim()) {
      await OBR.notification.show('Completa nombre, aspecto y carácter antes de guardar.', 'WARNING');
      return;
    }
    gmNpcShareBusy = true;
    try {
      const metadata = await OBR.room.getMetadata();
      const current = normalizeSharedGmNpcs(metadata?.[SHARED_GM_NPCS_KEY]);
      const next = [...current, { id: `npc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, npc: clone(npc), hidden: false }];
      await OBR.room.setMetadata({ [SHARED_GM_NPCS_KEY]: next });
      syncSharedGmNpcs(await OBR.room.getMetadata());
      await OBR.notification.show('Personaje guardado en Personajes importantes.', 'SUCCESS');
      gmNpcCharacters = [createGmNpc(selectedGmNpcGenre, npc.nameGender || 'masculine')];
      saveGmNpcCharacters();
    } catch (error) {
      console.error('No se pudo guardar el PNJ importante', error);
      await OBR.notification.show('No se pudo guardar el personaje.', 'ERROR');
    } finally { gmNpcShareBusy = false; }
  }

  async function setGmNpcHidden(id: string, hidden: boolean) {
    if (!$isGM || !OBR.isAvailable || gmNpcShareBusy) return;
    gmNpcShareBusy = true;
    try {
      const metadata = await OBR.room.getMetadata();
      const current = normalizeSharedGmNpcs(metadata?.[SHARED_GM_NPCS_KEY]);
      await OBR.room.setMetadata({ [SHARED_GM_NPCS_KEY]: current.map((entry) => entry.id === id ? { ...entry, hidden } : entry) });
      syncSharedGmNpcs(await OBR.room.getMetadata());
    } catch (error) {
      console.error('No se pudo cambiar la visibilidad del PNJ', error);
      await OBR.notification.show('No se pudo actualizar la visibilidad.', 'ERROR');
    } finally { gmNpcShareBusy = false; }
  }

  async function deleteGmNpc(id: string) {
    if (!$isGM || !OBR.isAvailable || gmNpcShareBusy) return;
    gmNpcShareBusy = true;
    try {
      const metadata = await OBR.room.getMetadata();
      const current = normalizeSharedGmNpcs(metadata?.[SHARED_GM_NPCS_KEY]);
      await OBR.room.setMetadata({ [SHARED_GM_NPCS_KEY]: current.filter((entry) => entry.id !== id) });
      syncSharedGmNpcs(await OBR.room.getMetadata());
      await OBR.notification.show('Personaje eliminado de la lista.', 'SUCCESS');
    } catch (error) {
      console.error('No se pudo eliminar el PNJ', error);
      await OBR.notification.show('No se pudo eliminar el personaje.', 'ERROR');
    } finally { gmNpcShareBusy = false; }
  }

  function normalizeSharedGmNpcs(shared: any): Array<{ id: string; npc: GmNpc; hidden?: boolean }> {
    if (!Array.isArray(shared)) return [];
    return shared.flatMap((entry: any) => {
      if (!entry?.npc?.name || !entry.npc.appearance || !entry.npc.personality) return [];
      return [{ id: String(entry.id || `legacy-${entry.index ?? Math.random().toString(36).slice(2)}`), npc: entry.npc, hidden: entry.hidden === true }];
    });
  }

  function syncSharedGmNpcs(metadata: any) {
    sharedGmNpcs = normalizeSharedGmNpcs(metadata?.[SHARED_GM_NPCS_KEY]);
  }

  function gmNpcNotesStorageKey() {
    const room = OBR.isAvailable ? OBR.room.id : 'local';
    return 'mimprov-gm-npc-notes-v2-' + room;
  }

  function loadGmNpcNotes() {
    const stored = localStorage.getItem(gmNpcNotesStorageKey());
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        gmNpcNotes = Array.isArray(parsed) ? parsed.filter((note: any) => note && typeof note.text === 'string' && Number.isFinite(note.savedAt)) : [];
      } catch {
        gmNpcNotes = [];
      }
    } else {
      const room = OBR.isAvailable ? OBR.room.id : 'local';
      const legacyNote = localStorage.getItem('mimprov-gm-npc-notes-v1-' + room) || '';
      gmNpcNotes = legacyNote.trim() ? [{ id: 'legacy-' + Date.now(), text: legacyNote, savedAt: Date.now() }] : [];
      persistGmNpcNotes();
    }
    gmNpcNotes = [...gmNpcNotes].sort((a, b) => b.savedAt - a.savedAt);
  }

  function persistGmNpcNotes() {
    localStorage.setItem(gmNpcNotesStorageKey(), JSON.stringify(gmNpcNotes));
  }

  function saveGmNpcNote() {
    const text = gmNpcNoteDraft.trim();
    if (!text) return;
    gmNpcNotes = [{ id: String(Date.now()) + '-' + Math.random().toString(36).slice(2), text, savedAt: Date.now() }, ...gmNpcNotes];
    gmNpcNoteDraft = '';
    persistGmNpcNotes();
  }

  function deleteGmNpcNote(id: string) {
    gmNpcNotes = gmNpcNotes.filter(note => note.id !== id);
    persistGmNpcNotes();
  }

  function formatGmNpcNoteDate(timestamp: number) {
    return new Date(timestamp).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function saveGmNpcCharacters() {
    const room = OBR.isAvailable ? OBR.room.id : 'local';
    localStorage.setItem('mimprov-gm-npcs-v2-' + room, JSON.stringify(gmNpcCharacters));
    localStorage.setItem('mimprov-gm-npc-genre-v1-' + room, selectedGmNpcGenre);
  }

  function loadGmNpcCharacters() {
    const room = OBR.isAvailable ? OBR.room.id : 'local';
    const key = 'mimprov-gm-npcs-v2-' + room;
    try {
      const savedGenre = localStorage.getItem('mimprov-gm-npc-genre-v1-' + room) || 'fantasy';
      const migratedGenre: Record<string, GmNpcGenre> = {
        fantasy: 'fantasy', scifi: 'cyberpunk', horror: 'contemporary-horror',
        modern: 'contemporary-horror', postapocalyptic: 'cyberpunk'
      };
      const normalizedGenre = migratedGenre[savedGenre] || savedGenre;
      selectedGmNpcGenre = GM_NPC_GENRES.some((genre) => genre.id === normalizedGenre) ? normalizedGenre as GmNpcGenre : 'fantasy';
      const raw = localStorage.getItem(key) || localStorage.getItem('mimprov-gm-npcs-v1-' + room);
      const stored = raw ? JSON.parse(raw) : [];
      const previousDraft = Array.isArray(stored) ? stored.find((npc: any) => npc?.name && npc?.appearance && npc?.personality) : null;
      gmNpcCharacters = [previousDraft ? { ...previousDraft } : createGmNpc(selectedGmNpcGenre)];
      if (previousDraft?.genre && GM_NPC_GENRES.some((genre) => genre.id === previousDraft.genre)) selectedGmNpcGenre = previousDraft.genre;
    } catch {
      selectedGmNpcGenre = 'fantasy';
      gmNpcCharacters = [createGmNpc(selectedGmNpcGenre)];
    }
    saveGmNpcCharacters();
  }

  function changeGmNpcGenre() {
    gmNpcCharacters = [createGmNpc(selectedGmNpcGenre, gmNpcCharacters[0]?.nameGender || 'masculine')];
    saveGmNpcCharacters();
  }

  function changeGmNpcGender(index: number, gender: GmNpcNameGender) {
    const npc = gmNpcCharacters[0]; if (!npc) return;
    const appearanceGender: AppearanceGender = gender === 'feminine' ? 'female' : 'male';
    const age = npc.appearanceAge || APPEARANCE_AGES[Math.floor(Math.random() * APPEARANCE_AGES.length)].value;
    gmNpcCharacters = [{ ...npc, nameGender: gender, name: getRandomGmNpcName(npc.genre, gender), appearanceGender, appearanceAge: age, appearance: getRandomAppearance(age, appearanceGender) }];
    updateGmNpc();
  }

  function rerollGmNpcName(index: number) {
    const npc = gmNpcCharacters[0]; if (!npc) return;
    const gender = npc.nameGender || 'masculine';
    gmNpcCharacters = [{ ...npc, name: getRandomGmNpcName(npc.genre, gender), nameGender: gender }];
    updateGmNpc();
  }

  function rerollGmNpcAppearance(index: number) {
    const npc = gmNpcCharacters[0]; if (!npc) return;
    const age = npc.appearanceAge || 'adult';
    const gender = npc.appearanceGender || (npc.nameGender === 'feminine' ? 'female' : 'male');
    gmNpcCharacters = [{ ...npc, appearance: getRandomAppearance(age, gender) }];
    updateGmNpc();
  }

  function rerollGmNpcPersonality(index: number) {
    const npc = gmNpcCharacters[0]; if (!npc) return;
    gmNpcCharacters = [{ ...npc, personality: getRandomGmNpcPersonality(npc.genre) }];
    updateGmNpc();
  }

  async function rerollGmNpc(index: number) {
    gmNpcCharacters = [createGmNpc(selectedGmNpcGenre, gmNpcCharacters[0]?.nameGender || 'masculine')];
    saveGmNpcCharacters();
  }

  function loadGmTracker() {
    loadGmNpcCharacters();
    loadGmNpcNotes();
    try {
      const room = OBR.isAvailable ? OBR.room.id : 'local';
      const raw = localStorage.getItem('mimprov-gm-v1-' + room);
      gmTracker = raw ? JSON.parse(raw) : { players: {}, conflict: { danger: 'Bajo' } };
      if (!gmTracker || typeof gmTracker !== 'object') gmTracker = { players: {}, conflict: { danger: 'Bajo', resistance: null } };
      if (!gmTracker.players || typeof gmTracker.players !== 'object') gmTracker.players = {};
      if (typeof gmTracker.magicEnabled !== 'boolean') gmTracker.magicEnabled = true;
      magicEnabled = gmTracker.magicEnabled;
      if (!gmTracker.conflict || typeof gmTracker.conflict !== 'object') gmTracker.conflict = { active: false, danger: 'Bajo' };
      delete gmTracker.conflict.resistance;
      delete gmTracker.conflict.rollCounts;
      delete gmTracker.conflict.countedRollIds;
      delete gmTracker.conflict.result;
      if (typeof gmTracker.conflict.active !== 'boolean') gmTracker.conflict.active = false;
      if (!['Bajo', 'Medio', 'Alto'].includes(gmTracker.conflict.danger)) gmTracker.conflict.danger = 'Bajo';
    } catch { gmTracker = { players: {}, conflict: { active: false, danger: 'Bajo' } }; }
    conflictActive = gmTracker.conflict.active === true;
    conflictDanger = gmTracker.conflict.danger || 'Bajo';
    saveGmTracker();
  }
  function saveGmTracker() {
    const room = OBR.isAvailable ? OBR.room.id : 'local';
    localStorage.setItem('mimprov-gm-v1-' + room, JSON.stringify(gmTracker));
    gmTracker = clone(gmTracker);
    if (OBR.isAvailable && $isGM) {
      const allStates: Record<string, string[]> = {};
      const allRollModifiers: Record<string, string> = {};
      Object.entries(gmTracker.players || {}).forEach(([id, tracker]: [string, any]) => {
        allStates[id] = Array.isArray(tracker.states) ? [...tracker.states] : [];
        allRollModifiers[id] = ['advantage', 'disadvantage'].includes(tracker.rollModifier) ? tracker.rollModifier : 'normal';
      });
      return OBR.room.setMetadata({ [STATE_KEY]: allStates, [ROLL_MODIFIER_KEY]: allRollModifiers, [CONFLICT_KEY]: clone(gmTracker.conflict), [MAGIC_ENABLED_KEY]: gmTracker.magicEnabled !== false }).then(async () => {
        await OBR.broadcast.sendMessage(STATE_SYNC_CHANNEL, { states: allStates, rollModifiers: allRollModifiers }, { destination: 'ALL' });
        await OBR.broadcast.sendMessage(CONFLICT_SYNC_CHANNEL, clone(gmTracker.conflict), { destination: 'ALL' });
      }).catch((error) => {
        console.error('No se pudieron publicar los datos de seguimiento de los personajes', error);
        throw error;
      });
    }
  }
  function setMagicEnabled(enabled: boolean) {
    gmTracker.magicEnabled = enabled;
    magicEnabled = enabled;
    if (!enabled) {
      character.traits = character.traits.filter((trait: string) => trait !== 'Iniciado en lo arcano');
      playerMagicRecord = { spells: [] };
      selectedMagicSpellId = '';
    }
    saveGmTracker();
  }
  function playerTracker(id: string) {
    if (!gmTracker.players[id]) gmTracker.players[id] = { states: [], risk: 'Ninguno' };
    const tracker = gmTracker.players[id];
    if (Array.isArray(tracker.states)) tracker.states = tracker.states.map((stateName: string) => stateName === 'Deprimido' ? 'Debilitado' : stateName).filter((stateName: string) => stateName !== 'Abrumado' && stateName !== 'Incapacitado');
    return gmTracker.players[id];
  }
  function getPlayerCharacter(player: any): Character | undefined {
    const stored = player?.metadata?.[DATA_KEY] as Character | undefined;
    return stored ? { ...stored, approaches: normalizeApproaches(stored.approaches) } : undefined;
  }

  function startCreation() {
    step = 0;
    character = blankCharacter();
    approachDraft = { Tenacidad: 0, Disciplina: 0, Instinto: 0, Ingenio: 0 };
    playerMagicRecord = { spells: [] };
    localStorage.removeItem('mimprov-character-v1');
    if (OBR.isAvailable && loaded && !$isGM) {
      OBR.player.setMetadata({ [DATA_KEY]: clone(character), [PLAYER_MAGIC_KEY]: { spells: [] } }).catch((error) => console.error('No se pudo reiniciar la creación del personaje', error));
    }
  }
  function isFixedArchetypeTrait(trait: string): boolean {
    return (ARCHETYPES[character.archetype]?.traits || []).some((fixed) => fixed === trait || (fixed === 'Conocedor de...' && trait.startsWith('Conocedor de ')));
  }
  function updateArchetypeKnowledge(value: string) {
    const index = character.traits.findIndex((trait) => trait === 'Conocedor de...' || trait.startsWith('Conocedor de '));
    if (index < 0) return;
    const previous = character.traits[index];
    const next = value.trim() ? 'Conocedor de ' + value.trim() : 'Conocedor de...';
    character.traits[index] = next;
    character.inventory = character.inventory.map((item) => item.trait === previous ? { ...item, trait: next } : item);
    updateCharacter();
  }
  function selectArchetype(name: string) {
    const archetype = ARCHETYPES[name];
    if (!archetype) return;
    character.archetype = name;
    customTraitField = '';
    character.approaches = { ...archetype.approaches };
    approachDraft = { ...archetype.approaches };
    character.traits = [...archetype.traits];
    character.inventory = [];
    character.traits.forEach((trait) => {
      const equipment = equipmentForTrait(trait);
      equipment.forEach((item, i) => character.inventory.push({ id: Date.now() + i + character.inventory.length, name: item, trait }));
    });
    updateCharacter();
  }
  function nextStep() {
    if (step === 1 && !character.archetype) return;
    if (step === 2 && !character.concept.trim()) return;
    if (step === 5 && !approachValid) return;
    if (step === 6 && character.traits.length !== 4) return;
    if (step === 7 && !inventoryValid) return;
    if (step === 5) character.approaches = { ...approachDraft };
    if (step < 8) step += 1;
    else { character.created = true; character.will = 4; character.maxWill = 4; updateCharacter(); editingCharacter = false; activeTab = 'hoja'; }
  }
  function previousStep() { if (step > 0) step -= 1; }
  function setApproach(name: string, value: number) {
    const fixedValue = ARCHETYPES[character.archetype]?.approaches[name] || 0;
    if (fixedValue > 0 && value < fixedValue) return;
    const nextValue = Math.max(fixedValue, Math.min(2, value));
    const currentValue = Number(approachDraft[name]) || 0;
    if (approachTotal - currentValue + nextValue > 4) return;
    approachDraft = { ...approachDraft, [name]: nextValue };
  }
  function setCharacterApproach(name: string, value: number) {
    const fixedValue = ARCHETYPES[character.archetype]?.approaches[name] || 0;
    const nextValue = Math.max(fixedValue, Math.min(2, value));
    const currentValue = Number(character.approaches[name]) || 0;
    if (characterApproachTotal - currentValue + nextValue > 4) return;
    character.approaches = { ...character.approaches, [name]: nextValue };
    updateCharacter();
  }
  function addTrait() {
    const trait = traitDraft === 'Conocedor de...' && customTraitField.trim()
      ? 'Conocedor de ' + customTraitField.trim()
      : traitDraft === 'Personalizado' ? customTraitField.trim() : traitDraft;
    if (!trait || character.traits.length >= 4 || character.traits.includes(trait)) return;
    if (traitDraft === 'Personalizado') {
      if (!customTraitDescription.trim()) return;
      character.customTraits = { ...(character.customTraits || {}), [trait]: customTraitDescription.trim() };
    }
    character.traits = [...character.traits, trait];
    const equipment = traitDraft === 'Personalizado'
      ? ['Objeto o herramienta 1', 'Objeto o herramienta 2', 'Objeto o herramienta 3']
      : equipmentForTrait(trait);
    equipment.forEach((name, i) => character.inventory.push({ id: Date.now() + i + character.inventory.length, name, trait }));
    traitDraft = ''; customTraitField = ''; customTraitDescription = ''; updateCharacter();
  }
  function removeTrait(trait: string) {
    if (isFixedArchetypeTrait(trait)) return;
    character.traits = character.traits.filter(t => t !== trait);
    character.inventory = character.inventory.filter(i => i.trait !== trait);
    if (character.customTraits) { delete character.customTraits[trait]; }
    updateCharacter();
  }
  function addInventoryItem() {
    character.inventory = [...character.inventory, { id: Date.now(), name: '', trait: 'Personal' }];
    updateCharacter();
  }
  function removeInventoryItem(id: number) {
    character.inventory = character.inventory.filter(i => i.id !== id);
    updateCharacter();
  }
  function finishEdit() {
    if (!characterApproachesValid) {
      alert('Los Enfoques deben sumar exactamente 4 puntos y ninguno puede superar 2.');
      return;
    }
    updateCharacter(); editingCharacter = false;
  }
  function adjustWill(delta: number) { character.will = Math.max(0, Math.min(character.maxWill, character.will + delta)); updateCharacter(); if (OBR.isAvailable && !$isGM) OBR.broadcast.sendMessage(PLAYER_RESOURCE_SYNC_CHANNEL, { playerId: $currentPlayerId, will: character.will, effortCoins: visibleEffortCoins }, { destination: 'ALL' }).catch((error) => console.error('No se pudo sincronizar la Voluntad', error)); }
  function adjustEffortCoins(delta: number) {
    if (![-1, 1].includes(delta)) return;
    const hadSelectedEffortDie = effortDiceBonus > 0;
    const adjustment = delta + (hadSelectedEffortDie ? 1 : 0);
    visibleEffortCoins = Math.max(0, Math.min(3, visibleEffortCoins + adjustment));
    effortDiceBonus = 0;
    localStorage.setItem(effortCoinsStorageKey, String(visibleEffortCoins));
    if (OBR.isAvailable && !$isGM) OBR.broadcast.sendMessage(PLAYER_RESOURCE_SYNC_CHANNEL, { playerId: $currentPlayerId, will: character.will, effortCoins: visibleEffortCoins }, { destination: 'ALL' }).catch((error) => console.error('No se pudo sincronizar el saldo de esfuerzo', error));
    if (hadSelectedEffortDie) appendSessionLog({ type: 'effort-cancelled', title: 'Uso de moneda reiniciado', detail: 'El ajuste manual canceló el dado adicional y devolvió la moneda reservada.', timestamp: Date.now() });
  }
  function restCharacter() {
    if (!confirm('¿Confirmas que hubo un descanso suficiente o atención médica adecuada?')) return;
    adjustWill(2);
  }
  function toggleState(id: string, stateName: string) {
    const t = playerTracker(id);
    const player = partyMembers.find((member) => member.id === id);
    const playerName = getPlayerCharacter(player)?.name || player?.name || 'Jugador';
    const removing = t.states.includes(stateName);
    if (removing) t.states = t.states.filter((s: string) => s !== stateName);
    else t.states = [...t.states, stateName];
    appendSessionLog({ playerId: id, playerName, type: 'gm-state', title: removing ? 'Estado retirado' : 'Estado impuesto', detail: `${removing ? 'El narrador retiró' : 'El narrador impuso'} el estado «${stateName}».` });
    saveGmTracker();
  }
  async function deletePlayerCharacter(player: any, alreadyConfirmed = false) {
    const stored = getPlayerCharacter(player);
    if (!stored?.created) return;
    const name = stored.name || player.name;
    if (!alreadyConfirmed && !confirm(`¿Borrar la ficha de ${name}? El personaje volverá al estado de creación y el jugador tendrá que crearlo nuevamente.`)) return;
    try {
      await OBR.broadcast.sendMessage(DELETE_CHARACTER_CHANNEL, {
        action: 'DELETE_CHARACTER',
        playerId: player.id,
        requestedAt: Date.now()
      }, { destination: 'ALL' });
      const tracker = playerTracker(player.id);
      tracker.states = [];
      saveGmTracker();
    } catch (error) {
      console.error('No se pudo solicitar el borrado de la ficha', error);
      alert('No se pudo completar el borrado de la ficha. Comprueba la conexión con Owlbear Rodeo.');
    }
  }

  async function requestOwnCharacterDeletion() {
    if (!character.created) return;
    if (!confirm(`¿Eliminar tu personaje ${character.name || ''}? También se eliminarán los conjuros guardados en tu ficha.`)) return;
    activeSavedCharacterId = null;
    if (!OBR.isAvailable || !$currentPlayerId) {
      character = blankCharacter();
      localStorage.removeItem('mimprov-character-v1');
      editingCharacter = false;
      step = 0;
      return;
    }
    try {
      await OBR.broadcast.sendMessage(DELETE_CHARACTER_CHANNEL, {
        action: 'PLAYER_DELETE_REQUEST',
        playerId: $currentPlayerId,
        requestedAt: Date.now()
      }, { destination: 'ALL' });
    } catch (error) {
      console.error('No se pudo solicitar la eliminación del personaje', error);
      alert('No se pudo enviar la solicitud. Comprueba tu conexión con Owlbear Rodeo.');
    }
  }

  function resolveConflict() {
    const conflict = gmTracker.conflict || { active: false, danger: 'Bajo' };
    conflict.active = false;
    gmTracker.conflict = conflict;
    saveGmTracker();
  }

  function setPlayerRollModifier(id: string, modifier: 'normal' | 'advantage' | 'disadvantage') {
    const tracker = playerTracker(id);
    const previous = tracker.rollModifier || 'normal';
    tracker.rollModifier = modifier;
    if (previous !== modifier) {
      const player = partyMembers.find((member) => member.id === id);
      const playerName = getPlayerCharacter(player)?.name || player?.name || 'Jugador';
      const label = modifier === 'advantage' ? 'ventaja' : modifier === 'disadvantage' ? 'desventaja' : 'modificador retirado';
      appendSessionLog({ playerId: id, playerName, type: 'gm-modifier', title: modifier === 'normal' ? 'Ventaja/desventaja retirada' : `Narrador impone ${label}`, detail: modifier === 'normal' ? 'El narrador retiró la ventaja o desventaja.' : `El narrador aplicó ${label} a las tiradas del personaje.` });
    }
    saveGmTracker();
    OBR.broadcast.sendMessage(ROLL_MODIFIER_SYNC_CHANNEL, { playerId: id, modifier, updatedAt: Date.now() }, { destination: 'ALL' }).catch((error) => console.error('No se pudo sincronizar la ventaja o desventaja', error));
  }
  function setSingleRollRisk(active: boolean) {
    if (!gmTracker.conflict) gmTracker.conflict = { active: false, danger: 'Bajo' };
    if (active) {
      gmTracker.conflict.singleRollRisk = {
        active: true,
        id: `risk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        danger: gmTracker.conflict.danger || 'Bajo'
      };
    } else {
      gmTracker.conflict.singleRollRisk = { ...(gmTracker.conflict.singleRollRisk || {}), active: false };
    }
    saveGmTracker();
  }

  function setConflictActive(active: boolean) {
    if (!gmTracker.conflict) gmTracker.conflict = { active: false, danger: 'Bajo' };
    const conflict = gmTracker.conflict;
    if (active) {
      const participants = partyMembers.map(player => player.id);
      if (!participants.length) { alert('No hay personajes creados para iniciar el conflicto.'); return; }
      conflict.participantIds = participants;
      conflict.exemptIds = [];
      conflict.active = true;
    } else {
      conflict.active = false;
    }
    saveGmTracker();
  }
  function setConflictDanger(danger: string) {
    if (!gmTracker.conflict) gmTracker.conflict = { active: false, danger: 'Bajo' };
    const previous = gmTracker.conflict.danger;
    gmTracker.conflict.danger = danger;
    if (previous !== danger && gmTracker.conflict.active) {
      (gmTracker.conflict.participantIds || []).filter((id: string) => !(gmTracker.conflict.exemptIds || []).includes(id)).forEach((id: string) => {
        const player = partyMembers.find((member) => member.id === id);
        appendSessionLog({ playerId: id, playerName: getPlayerCharacter(player)?.name || player?.name || 'Jugador', type: 'gm-state', title: 'Peligro del conflicto modificado', detail: `El narrador cambió el nivel de peligro de ${previous || 'Bajo'} a ${danger}.` });
      });
    }
    saveGmTracker();
  }
</script>

<svelte:head>
  <title>DummySheet MIMPROV</title>
</svelte:head>

<div class="app-shell">
  {#if rollToast}<div class="system-roll-toast {rollToast.type}" role="status" aria-live="assertive">{rollToast.text}</div>{/if}
  {#if !$isGM && sessionStarted}
    <nav class="main-tabs">
      <button class:active={activeTab === 'hoja' || activeTab === 'personaje'} on:click={() => { resetSheetRollSelection(); activeTab = character.created ? 'hoja' : 'personaje'; }}>Hoja de personaje</button>
      <button class:active={activeTab === 'pnj-importantes'} on:click={() => { activeTab = 'pnj-importantes'; }}>Personajes importantes</button>
      <button class:active={activeTab === 'notas'} on:click={() => { activeTab = 'notas'; }}>Notas</button>
      <button class:active={activeTab === 'mis-personajes'} on:click={() => { activeTab = 'mis-personajes'; }}>Personajes guardados</button>
      <button class:active={activeTab === 'registro'} on:click={() => { activeTab = 'registro'; }}>Registro</button>
      <button class:active={activeTab === 'reglamento'} on:click={() => { activeTab = 'reglamento'; }}>Reglas y sistema</button>
      {#if cityMapShared}<button class:active={activeTab === 'mapa'} on:click={() => { activeTab = 'mapa'; }}>Mapa</button>{/if}
    </nav>
  {:else if $isGM}
    <nav class="main-tabs">
      <button class:active={activeTab === 'gm'} on:click={() => { activeTab = 'gm'; }}>Controles</button>
      <button class:active={activeTab === 'reglamento'} on:click={() => { activeTab = 'reglamento'; }}>Reglamento</button>
      <button class:active={activeTab === 'pnj'} on:click={() => { activeTab = 'pnj'; }}>Personajes importantes</button>
      <button class:active={activeTab === 'pnj-notas'} on:click={() => { activeTab = 'pnj-notas'; }}>Notas del narrador</button>
      <button class:active={activeTab === 'pnj-fichas'} on:click={() => { activeTab = 'pnj-fichas'; gmSheetApproach = ''; gmSheetTrait = ''; gmSheetLastRoll = null; }}>Hojas de personaje</button>
      <button class:active={activeTab === 'mapa'} on:click={() => { activeTab = 'mapa'; }}>Mapa</button>
    </nav>
  {/if}

  {#if !$isGM && !sessionStarted}
    <main class="content"><section class="card wizard"><div class="eyebrow">SALA EN ESPERA</div><h1>La sesión aún no ha comenzado</h1><p>La creación de personajes y las demás funciones estarán disponibles cuando el Narrador pulse <strong>Iniciar nueva sesión</strong>.</p></section></main>
  {:else if !$isGM && activeTab === 'personaje'}
    <main class="content">
      {#if !character.created}
        <section class="card wizard">
          <div class="eyebrow">CREACIÓN DE PERSONAJE · PASO {step + 1} DE 9</div>
          <div class="progress"><span style="width:{(step + 1) * 11.111}%"></span></div>
          {#if step === 0}
            <h1>¿Cómo se llama tu personaje?</h1>
            <label>Nombre y apellido<input bind:value={character.name} list="mimprov-name-options" placeholder="Nombre del personaje"></label>
            <datalist id="mimprov-name-options">
              {#each nameOptions as option}<option value={option}></option>{/each}
            </datalist>
            <div class="name-generator">
              <label>Ambientación<select bind:value={nameStyle}>
                <option value="fantasy">Fantasía</option><option value="contemporary">Contemporánea</option><option value="futuristic">Futurista</option>
              </select></label>
              <label>Tipo de nombre<select bind:value={nameGender}>
                <option value="masculine">Hombre</option><option value="feminine">Mujer</option><option value="unisex">Unisex</option>
              </select></label>
              <button type="button" class="name-dice" on:click={generateRandomName} aria-label="Generar nombre aleatorio">🎲 Generar nombre</button>
            </div>
            <small class="muted">Puedes escribir el nombre completo o generar un nombre y apellido aleatorios.</small>
            <div class="card" style="margin-top:1rem">
              <strong>¿Ya tienes tu personaje creado en la página de MIMPROV?</strong>
              <p class="muted">Importa su archivo JSON para cargar la ficha completa y saltarte todos los pasos de creación.</p>
              <label class="import-button">Importar ficha MIMPROV desde JSON<input type="file" accept="application/json,.json" on:change={importCharacter}></label>
            </div>
          {:else if step === 1}
            <h1>¿Cuál es su arquetipo?</h1>
            <p>El arquetipo aporta 2 puntos de Enfoque y 2 Rasgos fijos. Junto con el concepto, también define cuándo puedes gastar monedas de esfuerzo.</p>
            <div class="trait-picker"><select value={character.archetype} on:change={(event) => selectArchetype(event.currentTarget.value)}><option value="">Seleccionar arquetipo...</option>{#each Object.keys(ARCHETYPES) as archetype}<option value={archetype}>{archetype}</option>{/each}</select></div>
            {#if character.archetype}<div class="selected-list"><strong>{character.archetype}</strong><p>{ARCHETYPES[character.archetype].description}</p><p>Enfoques: {APPROACHES.filter(name => ARCHETYPES[character.archetype].approaches[name]).join(' 1 · ')} 1.</p><p>Rasgos fijos: {ARCHETYPES[character.archetype].traits.map(traitLabel).join(' · ')}</p></div>{/if}
          {:else if step === 2}
            <h1>¿Cuál es su concepto?</h1>
            <p>Escribe una frase que describa quién es, qué lo caracteriza y qué guía sus acciones. El arquetipo y el concepto están unidos: la acción debe guardar relación con al menos uno de ellos para gastar una moneda de esfuerzo.</p>
            <label>Concepto<textarea bind:value={character.concept} rows="3" placeholder="Una exploradora que busca rutas seguras entre ciudades aisladas..."></textarea></label>
            <div class="name-generator concept-generator">
              <label>Género narrativo<select bind:value={conceptGenre}>
                <option value="fantasy">Fantasía</option><option value="scifi">Ciencia ficción</option><option value="horror">Terror</option><option value="modern">Contemporáneo / urbano</option><option value="postapocalyptic">Postapocalíptico</option>
              </select></label>
              <button type="button" class="name-dice" on:click={generateRandomConcept} aria-label="Generar concepto aleatorio">🎲 Generar concepto</button>
            </div>
            <small class="muted">Elige un género y genera una frase aleatoria. Puedes editarla libremente. </small>
          {:else if step === 3}
            <h1>¿Qué edad tiene?</h1>
            <label>Edad<input bind:value={character.age} placeholder="Edad o rango aproximado"></label>
          {:else if step === 4}
            <h1>¿Cómo es su apariencia?</h1>
            <p>Elige un rango de edad y si el personaje es hombre o mujer para recibir descripciones físicas generales que puedas usar o modificar.</p>
            <div class="name-generator">
              <label>Rango de edad<select bind:value={appearanceAge} on:change={syncAppearanceAge}>
                {#each APPEARANCE_AGES as age}<option value={age.value}>{age.label}</option>{/each}
              </select></label>
              <label>Género<select bind:value={appearanceGender}>
                <option value="male">Hombre</option><option value="female">Mujer</option>
              </select></label>
              <button type="button" class="name-dice" on:click={generateRandomAppearance}>🎲 Generar apariencia</button>
            </div>
            <label>Descripción física<textarea bind:value={character.appearance} rows="3" placeholder="La descripción completa aparecerá aquí. También puedes escribirla o modificarla."></textarea></label>
            <small class="muted">Cada generación combina al azar rasgos independientes —piel, ojos, cabello, rostro y complexión— en una sola descripción. La selección de rasgos ocurre internamente.</small>
          {:else if step === 5}
            <h1>Distribuye sus Enfoques</h1>
            <p>El arquetipo aporta 1 punto en cada uno de dos Enfoques. Distribuye los 2 puntos restantes libremente entre cualquiera de los cuatro; puedes aumentar cualquiera hasta 2 puntos. Los puntos iniciales del arquetipo se conservan.</p>
            {#each APPROACHES as name}
              <div class="approach-row"><div><strong>{name}</strong><small>{APPROACH_DESCRIPTIONS[name].long}{#if ARCHETYPES[character.archetype]?.approaches[name]} · Punto asignado por el arquetipo.{/if}</small></div><div class="stepper"><button on:click={() => setApproach(name, approachDraft[name] - 1)} disabled={approachDraft[name] <= (ARCHETYPES[character.archetype]?.approaches[name] || 0)}>−</button><b>{approachDraft[name]}</b><button on:click={() => setApproach(name, approachDraft[name] + 1)} disabled={approachDraft[name] >= 2 || approachTotal >= 4}>+</button></div></div>
            {/each}
            <div class:valid={approachValid} class="total-points">Puntos distribuidos: {approachTotal} / 4</div>
          {:else if step === 6}
            <h1>Completa tus cuatro Rasgos</h1>
            <p>El arquetipo aporta dos Rasgos fijos. Escoge otros dos de la lista disponible. «Iniciado en lo arcano» es una opción adicional y opcional.</p>
            <div class="selected-list"><strong>Rasgos fijos del arquetipo</strong>{#each character.traits.slice(0, 2) as trait}<div class="selected-item"><span>{traitLabel(trait, selectedGenre)}</span><small>Fijo</small></div>{/each}</div>
            {#if ARCHETYPES[character.archetype]?.traits.includes('Conocedor de...')}<label>{traitLabel('Conocedor de...', selectedGenre)}<select value={character.traits.find((trait) => trait.startsWith('Conocedor de '))?.replace('Conocedor de ', '') || ''} on:change={(event) => updateArchetypeKnowledge(event.currentTarget.value)}><option value="">Selecciona un conocimiento...</option>{#each knowledgeOptions(selectedGenre) as option}<option value={option}>{option}</option>{/each}</select></label>{/if}
            <div class="trait-picker">
              <select bind:value={traitDraft}><option value="">Seleccionar Rasgo...</option>{#each TRAITS.filter((trait) => magicEnabled || trait !== 'Iniciado en lo arcano') as trait}<option value={trait} disabled={character.traits.includes(trait) || character.traits.length >= 4}>{traitLabel(trait, selectedGenre)}</option>{/each}</select>
              {#if traitDraft === 'Conocedor de...'}<select bind:value={customTraitField}><option value="">Selecciona un conocimiento...</option>{#each knowledgeOptions(selectedGenre) as option}<option value={option}>{option}</option>{/each}</select>{:else if traitDraft === 'Personalizado'}<input bind:value={customTraitField} placeholder="Nombre del Rasgo"><textarea bind:value={customTraitDescription} rows="2" placeholder="Describe qué representa y cuándo se aplica."></textarea>{/if}
              <button on:click={addTrait} disabled={!traitDraft || (traitDraft === 'Conocedor de...' && !customTraitField.trim()) || (traitDraft === 'Personalizado' && (!customTraitField.trim() || !customTraitDescription.trim()))}>Añadir</button>
            </div>
            <div class="selected-list">{#each character.traits as trait}<div class="selected-item trait-description"><div><strong>{traitLabel(trait, selectedGenre)}</strong><small>{traitLabel(trait.startsWith('Conocedor de ') ? 'Conocedor de...' : trait, selectedGenre)} </small><p>{trait.startsWith('Conocedor de ') ? 'Posees conocimientos y experiencia en ' + trait.slice('Conocedor de '.length) + '. Puedes reconocer elementos propios de esa materia, comprender información especializada, recordar procedimientos y resolver problemas relacionados con ese ámbito.' : character.customTraits?.[trait] || TRAIT_DESCRIPTIONS[trait]?.long || 'Rasgo personalizado acordado con el Narrador.'}</p></div>{#if isFixedArchetypeTrait(trait)}<small>Fijo</small>{:else}<button class="remove" on:click={() => removeTrait(trait)}>Quitar</button>{/if}</div>{/each}</div>
            <div class="total-points" class:valid={character.traits.length === 4}>Rasgos seleccionados: {character.traits.length} / 4</div>
          {:else if step === 7}
            <h1>Prepara su equipo</h1>
            <p>Cada Rasgo entrega tres objetos asociados. Puedes editar los nombres de los objetos y añadir pertenencias personales.</p>
            {#each character.traits as trait}
              <div class="equipment-group"><h3>{traitLabel(trait, selectedGenre)}</h3>{#each character.inventory.filter(i => i.trait === trait) as item}
                <label class="inline-label"><input value={equipmentDisplayName(item, selectedGenre)} placeholder="Nombre del objeto" on:input={(e) => { item.name = e.currentTarget.value; updateCharacter(); }}></label>
              {/each}</div>
            {/each}
            <button class="secondary" on:click={addInventoryItem}>Añadir objeto personal</button>
            {#each character.inventory.filter(i => i.trait === 'Personal') as item}
              <div class="inventory-row"><input bind:value={item.name} placeholder="Objeto personal"><button class="remove" on:click={() => removeInventoryItem(item.id)}>×</button></div>
            {/each}
            <div class="total-points" class:valid={inventoryValid}>Cada Rasgo debe tener tres objetos con nombre. Los objetos personales también deben tener nombre. Total actual: {character.inventory.length}</div>
          {:else}
            <h1>Revisa el personaje</h1>
            <div class="summary"><p><strong>{character.name || 'Sin nombre'}</strong></p><p>{character.archetype} · {character.concept}</p><h3>Enfoques</h3>{#each APPROACHES as name}<p>{name}: {approachDraft[name]}</p>{/each}<h3>Rasgos</h3><p>{character.traits.map((trait) => traitLabel(trait, selectedGenre)).join(' · ')}</p><h3>Equipo</h3><p>{character.inventory.map(i => equipmentDisplayName(i, selectedGenre) || 'Objeto por definir').join(' · ')}</p><p>Voluntad inicial: 4 / 4</p><p>Monedas de esfuerzo iniciales: 3 / 3</p></div>
          {/if}
          <div class="wizard-actions">
            {#if step > 0}<button class="secondary" on:click={previousStep}>Anterior</button>{/if}
            <button on:click={nextStep} disabled={(step === 1 && !character.archetype) || (step === 2 && !character.concept.trim()) || (step === 5 && !approachValid) || (step === 6 && character.traits.length !== 4) || (step === 7 && !inventoryValid)}>{step === 8 ? 'Crear personaje' : 'Continuar'}</button>
          </div>
        </section>
      {:else}
        <section class="character-sheet">
          <header class="sheet-header"><div class="sheet-title-group"><div class="character-portrait-wrap">{#if character.portrait}<img class="character-portrait" src={character.portrait} alt="Retrato de {character.name || 'personaje'}">{:else}<div class="character-portrait character-portrait-empty" aria-label="Sin retrato">?</div>{/if}</div><div class="sheet-title"><div class="eyebrow">PERSONAJE MIMPROV</div><h1>{character.name || 'Sin nombre'}</h1><p>{character.archetype} · {character.concept}</p><div class="portrait-actions"><label class="import-button portrait-upload">Subir imagen<input type="file" accept="image/*" on:change={uploadCharacterPortrait}></label>{#if character.portrait}<button class="secondary" on:click={removeCharacterPortrait}>Quitar imagen</button>{/if}<small>Imagen cuadrada de 512 × 512 px.</small></div></div></div><div class="sheet-header-actions"><button class="secondary" on:click={() => editingCharacter = !editingCharacter}>{editingCharacter ? 'Cerrar edición' : 'Editar ficha'}</button><button class="danger-button" on:click={requestOwnCharacterDeletion}>Eliminar personaje</button></div></header>
          <section class="card extra-info"><h2>Datos del personaje</h2><p><strong>Edad:</strong> {character.age || '—'}</p><p><strong>Apariencia:</strong> {character.appearance || '—'}</p><p><strong>Experiencia:</strong> {character.experience || '—'}</p></section>
          {#if editingCharacter}
            <div class="card edit-card">
              <label>Nombre<input bind:value={character.name} on:input={updateCharacter}></label>
              <label>Concepto<textarea bind:value={character.concept} on:input={updateCharacter}></textarea></label>
              <label>Edad<input bind:value={character.age} on:input={updateCharacter}></label>
              <label>Apariencia<textarea bind:value={character.appearance} on:input={updateCharacter}></textarea></label>
              <label>Experiencia<input bind:value={character.experience} on:input={updateCharacter}></label>
              <h3>Enfoques</h3><p class="muted">Puntos distribuidos: {characterApproachTotal} / 4. Puedes repartir los 2 puntos adicionales entre cualquiera de los cuatro Enfoques. El punto inicial del arquetipo se conserva y ningún Enfoque puede superar 2.</p>{#each APPROACHES as name}<div class="approach-row"><strong>{name}</strong><div class="stepper"><button on:click={() => setCharacterApproach(name, character.approaches[name] - 1)} disabled={character.approaches[name] <= (ARCHETYPES[character.archetype]?.approaches[name] || 0)}>−</button><b>{character.approaches[name]}</b><button on:click={() => setCharacterApproach(name, character.approaches[name] + 1)} disabled={character.approaches[name] >= 2 || characterApproachTotal >= 4}>+</button></div></div>{/each}
              <h3>Rasgos</h3>{#if ARCHETYPES[character.archetype]?.traits.includes('Conocedor de...')}<label>{traitLabel('Conocedor de...', selectedGenre)}<input list="mimprov-knowledge-options" value={character.traits.find((trait) => trait.startsWith('Conocedor de '))?.replace('Conocedor de ', '') || ''} on:input={(event) => updateArchetypeKnowledge(event.currentTarget.value)} placeholder="Elige o escribe un conocimiento"></label><datalist id="mimprov-knowledge-options">{#each knowledgeOptions(selectedGenre) as option}<option value={option}></option>{/each}</datalist>{/if}{#each character.traits as trait}<div class="selected-item"><span>{traitLabel(trait, selectedGenre)}</span>{#if isFixedArchetypeTrait(trait)}<small>Fijo</small>{:else}<button class="remove" on:click={() => removeTrait(trait)}>Quitar</button>{/if}</div>{/each}<div class="trait-picker"><select bind:value={traitDraft}><option value="">Añadir Rasgo...</option>{#each TRAITS.filter((trait) => magicEnabled || trait !== 'Iniciado en lo arcano') as trait}<option value={trait} disabled={character.traits.includes(trait) || character.traits.length >= 4}>{traitLabel(trait, selectedGenre)}</option>{/each}</select>{#if traitDraft === 'Conocedor de...'}<input bind:value={customTraitField} list="mimprov-knowledge-options" placeholder="Elige o escribe un conocimiento"><datalist id="mimprov-knowledge-options">{#each knowledgeOptions(selectedGenre) as option}<option value={option}></option>{/each}</datalist>{/if}<button on:click={addTrait} disabled={!traitDraft || (traitDraft === 'Conocedor de...' && !customTraitField.trim())}>Añadir</button></div>
              <button on:click={finishEdit}>Guardar cambios</button>
            </div>
          {/if}
          <section class="card export-tools">
            <h2>Exportar e importar ficha</h2>
            <p class="muted">Guarda una copia de tu personaje en un archivo JSON o carga una copia exportada anteriormente.</p>
            <div class="export-actions">
              <button on:click={exportCharacter}>Exportar personaje</button>
              <label class="import-button">Importar personaje<input type="file" accept="application/json,.json" on:change={importCharacter}></label>
            </div>
          </section>
          <div class="sheet-grid">
            <section class="card"><h2>Enfoques</h2>{#each APPROACHES as name}<div class="approach-row compact"><div><strong>{name}</strong><small>{APPROACH_DESCRIPTIONS[name].short}</small></div><span class="score">{character.approaches[name]}</span></div>{/each}</section>
            <section class="card"><h2>Rasgos</h2>{#each character.traits as trait}<div class="trait-line"><strong>{traitLabel(trait, selectedGenre)}</strong><small>{traitLabel(trait.startsWith('Conocedor de ') ? 'Conocedor de...' : trait, selectedGenre)} </small><p>{trait.startsWith('Conocedor de ') ? 'Conocimientos y experiencia en ' + trait.slice('Conocedor de '.length) + '.' : TRAIT_DESCRIPTIONS[trait]?.short || ''}</p></div>{/each}</section>
            <section class="card"><h2>Voluntad</h2><div class="will-value">{character.will}<small> / {character.maxWill}</small></div><div class="will-controls"><button on:click={() => adjustWill(-1)} disabled={character.will <= 0}>−</button><button on:click={() => adjustWill(1)} disabled={character.will >= character.maxWill}>+</button></div><button class="secondary full" on:click={restCharacter}>Descansar</button><p class="muted">Recuperas 2 puntos de Voluntad (sin superar el máximo). El descanso no recupera monedas de esfuerzo. Con Abrumado, tiras 2d6 y conservas el menor, sin importar otros modificadores. Si gastas una moneda para añadir un dado, esa tirada será de 1d6.</p></section>
            <section class="card extra-info"><h2>Monedas de esfuerzo</h2><div class="will-value">{visibleEffortCoins}<small> / 3 disponibles</small></div><p class="muted">Cada moneda permite añadir 1d6 a la próxima tirada o repetir todos los dados ignorando penalizaciones. Tu saldo se guarda localmente en este dispositivo y lo gestionas desde tu ficha.</p><button class="secondary full" on:click={() => spendEffort('extra-die')} disabled={!!pendingDiceRoll || (visibleEffortCoins <= 0 && effortDiceBonus <= 0)}>{effortDiceBonus > 0 ? 'Cancelar uso y devolver moneda' : 'Gastar moneda: +1d6 a la próxima tirada'}</button>{#if forcedLowRoll}<p class="muted">Abrumado: normalmente tiras 2d6 y conservas el menor. Si gastas una moneda para añadir un dado, esa tirada será de 1d6.</p>{/if}{#if lastRoll}<button class="secondary full" on:click={() => spendEffort('reroll')} disabled={visibleEffortCoins <= 0 || !!pendingDiceRoll}>Gastar moneda: repetir última tirada</button>{/if}</section>
            <section class="card"><h2>Estados</h2><div class="state-grid">{#each STATES as state}<label class="check-row"><input type="checkbox" checked={displayedStates.includes(state.name)} disabled><span><b>{state.name}</b><small>{state.enfoque}: {state.detail}</small></span></label>{/each}</div></section>
            {#if forcedLowRoll}<section class="card"><h2>Condición: Abrumado</h2><p>Mientras esté activo, tiras 2d6 y conservas el menor, sin importar otros modificadores. Si gastas una moneda para añadir un dado, tiras 1d6 en esa tirada. Si se debe a tener 0 Voluntad, desaparece al recuperar al menos 1 punto.</p></section>{/if}
            <section class="card"><h2>Equipo</h2>{#each character.inventory as item}<div class="inventory-line"><input value={equipmentDisplayName(item, selectedGenre)} placeholder="Objeto por definir" on:input={(event) => { item.name = event.currentTarget.value; updateCharacter(); }}><small>{traitLabel(item.trait, selectedGenre)}</small><button class="remove" on:click={() => removeInventoryItem(item.id)}>×</button></div>{/each}<button class="secondary full" on:click={addInventoryItem}>Añadir objeto</button></section>
          </div>
          <p class="sync-note">{OBR.isAvailable ? 'La ficha se sincroniza con Owlbear Rodeo.' : 'Modo de vista previa: la ficha se guarda en este navegador.'}</p>
        </section>
      {/if}
    </main>
  {:else if !$isGM && activeTab === 'mis-personajes'}
    <main class="content character-sheet-content">
      <section class="card">
        <div class="history-heading"><div><h1>Mis personajes</h1><p class="muted">Guarda copias de tus personajes para volver a utilizarlos en esta u otras partidas desde este dispositivo.</p></div></div>
        {#if savedCharacters.length}
          <div class="saved-character-list">
            {#each savedCharacters as saved}
              <article class="saved-character-card">
                {#if saved.character.portrait}<img src={saved.character.portrait} alt="Retrato de {saved.name}">{:else}<div class="saved-character-placeholder">?</div>{/if}
                <div class="saved-character-info"><h2>{saved.name}</h2><p>{saved.character.archetype} · {saved.character.concept}</p><small>Guardado: {new Date(saved.savedAt).toLocaleDateString()}</small></div>
                <div class="saved-character-actions"><button on:click={() => useSavedCharacter(saved)}>Usar personaje</button><button class="danger-button" on:click={() => deleteSavedCharacter(saved.id)}>Eliminar</button></div>
              </article>
            {/each}
          </div>
        {:else}
          <p class="muted">Todavía no has guardado personajes. Abre una ficha creada y pulsa «Guardar en Mis personajes».</p>
        {/if}
      </section>
    </main>
  {:else if !$isGM && activeTab === 'hoja'}
    <main class="content character-sheet-content">
      {#if !character.created}
        <section class="card wizard">
          <div class="eyebrow">CREACIÓN DE PERSONAJE</div>
          <h1>Creación de personaje</h1>
          <p>Responde las preguntas paso a paso. Al terminar, tu hoja de personaje aparecerá en esta misma pestaña.</p>
          <button on:click={() => { activeTab = 'personaje'; step = 0; editingCharacter = false; }}>Comenzar creación</button>
        </section>
      {:else}
      <PlayerCharacterSheet
        character={character}
        states={displayedStates}
        {activeStates}
        onToggleState={async (stateName) => {
          activeStates = activeStates.includes(stateName)
            ? activeStates.filter((name) => name !== stateName)
            : [...activeStates, stateName];
          localStorage.setItem(`${ACTIVE_STATES_KEY}-${$currentPlayerId}`, JSON.stringify(activeStates));
          try {
            if (OBR.isAvailable) await OBR.player.setMetadata({ [ACTIVE_STATES_KEY]: [...activeStates] });
          } catch (error) {
            console.error('No se pudo guardar la activación de Estados', error);
          }
        }}
        selectedEquipmentIds={validSelectedEquipmentIds}
        onToggleEquipment={async (itemId) => {
          selectedEquipmentIds = selectedEquipmentIds.includes(itemId)
            ? []
            : [itemId];
          localStorage.setItem(`${SELECTED_EQUIPMENT_KEY}-${$currentPlayerId}`, JSON.stringify(selectedEquipmentIds));
          try {
            if (OBR.isAvailable) await OBR.player.setMetadata({ [SELECTED_EQUIPMENT_KEY]: [...selectedEquipmentIds] });
          } catch (error) {
            console.error('No se pudo guardar la selección de objetos', error);
          }
        }}
        conflictActive={visibleConflictActive}
        effortCoins={visibleEffortCoins}
        spells={playerMagicRecord?.spells || []}
        magicEnabled={magicEnabled}
        catalogSpells={MAGIC_CATALOG}
        selectedSpellId={selectedMagicSpellId}
        canAddSpells={magicEnabled && character.traits.includes('Iniciado en lo arcano')}
        onSelectSpell={(id) => { selectedMagicSpellId = selectedMagicSpellId === id ? '' : id; dicePlusError = ''; }}
        onAddSpell={addCatalogSpell}
        {traitLabel}
        {equipmentDisplayName}
        traitDescription={(trait) => trait.startsWith('Conocedor de ') ? 'Conocimientos y experiencia en ' + trait.slice('Conocedor de '.length) + '.' : character.customTraits?.[trait] || TRAIT_DESCRIPTIONS[trait]?.long || TRAIT_DESCRIPTIONS[trait]?.short || 'Rasgo personalizado acordado con el Narrador.'}
        {selectedApproach}
        approachSelected={sheetApproachSelected}
        {selectedTrait}
        {rollModifier}
        onSelectRollModifier={(modifier) => { rollModifier = rollModifier === modifier ? 'normal' : modifier; }}
        {dicePool}
        {forcedLowRoll}
        {effortDiceBonus}
        pendingRoll={!!pendingDiceRoll}
        rollError={dicePlusError}
        {lastRoll}
        onSelectApproach={(name) => { if (sheetApproachSelected && selectedApproach === name) { selectedApproach = ''; sheetApproachSelected = false; } else { selectedApproach = name; sheetApproachSelected = true; } }}
        onSelectTrait={(name) => { selectedTrait = selectedTrait === name ? '' : name; if (!selectedTrait) rollHelp = false; }}
        onRoll={rollDice}
        onSpendEffort={spendEffort}
        onAdjustWill={(delta) => adjustWill(delta)}
        onAdjustEffort={(delta) => adjustEffortCoins(delta)}
        onUploadPortrait={uploadCharacterPortrait}
        onRemovePortrait={removeCharacterPortrait}
        onEdit={() => { activeTab = 'personaje'; editingCharacter = true; }}
        onSaveCharacter={saveCharacterToLibrary}
        onDeleteSavedCharacter={() => activeSavedCharacterId && deleteSavedCharacter(activeSavedCharacterId)}
        isSavedInLibrary={!!activeSavedCharacterId && savedCharacters.some((item) => item.id === activeSavedCharacterId)}
      />
      {/if}
    </main>
  {:else if !$isGM && activeTab === 'tiradas'}
    <main class="content">
      <div class="eyebrow">CONSTRUCTOR DE POOL</div>
      <h1>Tiradas</h1>
      {#if !character.created}
        <section class="card"><p>Primero debes crear tu personaje para construir una reserva de dados.</p></section>
      {:else}
        <section class="card pool-builder">
          <h2>Construye tu pool</h2>
          <label>Enfoque
            <select bind:value={selectedApproach}>
              {#each APPROACHES as approach}
                <option value={approach}>{approach} · {character.approaches[approach] || 0}d6</option>
              {/each}
            </select>
          </label>
          {#if playerMagicRecord?.spells?.length}
            <label>Conjuro (opcional)
              <select bind:value={selectedMagicSpellId}>
                <option value="">Tirada normal, sin magia</option>
                {#each playerMagicRecord.spells as spell}
                  <option value={spell.id}>{spell.name || spell.effect.slice(0, 90)} · {magicMagnitudeLabel(spell.magnitude)} · Riesgo {spellRiskLevel(spell)}</option>
                {/each}
              </select>
            </label>
            {#if selectedMagicSpell}<p class="muted">Conjuro seleccionado: {selectedMagicSpell.name || selectedMagicSpell.effect} · {magicMagnitudeLabel(selectedMagicSpell.magnitude)} · Riesgo {spellRiskLevel(selectedMagicSpell)}. La magia siempre implica riesgo.</p>{/if}
          {/if}
          <label>Rasgo
            <select bind:value={selectedTrait}>
              <option value="">Sin Rasgo</option>
              {#each character.traits as trait}
                <option value={trait}>{traitLabel(trait, selectedGenre)}</option>
              {/each}
            </select>
          </label>
          <div class="modifier-picker">
            <span>Modificador</span>
            <div class="modifier-options">
              <button class:active={rollModifier === 'normal'} class="secondary" on:click={() => rollModifier = 'normal'}>Normal</button>
              <button class:active={rollModifier === 'advantage'} class="secondary" on:click={() => rollModifier = 'advantage'}>Ventaja (+1d6)</button>
              <button class:active={rollModifier === 'disadvantage'} class="secondary" on:click={() => rollModifier = 'disadvantage'}>Desventaja (−1d6)</button>
            </div>
          </div>
          <div class="pool-summary">
            <div><small>Notación enviada a Dice+</small><strong>{diceNotation}</strong></div>
            <ul>
              <li>{selectedApproach}: +{selectedApproachScore}d6</li>
              <li>{selectedTrait ? selectedTrait + ': +1d6' : 'Sin Rasgo: +0d6'}</li>
              <li>{forcedLowRoll ? (effortDiceBonus > 0 ? 'Abrumado + moneda: tira 1d6; se ignoran los demás modificadores' : 'Abrumado: tira 2d6 y conserva el menor; se ignoran los demás modificadores') : rollModifier === 'advantage' ? 'Ventaja: añade 1d6 y conserva el mayor' : rollModifier === 'disadvantage' ? (dicePool <= 0 ? 'Desventaja: reduce 1d6; al quedar en 0 dados, tira 2d6 y conserva el menor' : 'Desventaja: resta 1d6 y conserva el mayor') : 'Tirada normal: conserva el mayor'}</li>
            </ul>
          </div>
          {#if dicePlusError}<p class="error-message">{dicePlusError}</p>{/if}
          
          <button class="roll-button" disabled={!!pendingDiceRoll} on:click={rollDice}>{pendingDiceRoll ? 'Tirando…' : effortDiceBonus > 0 ? 'Tirar dados con +1d6' : 'Tirar dados con Dice+'}</button>
          {#if visibleEffortCoins > 0 || effortDiceBonus > 0}
            <button class="secondary full" on:click={() => spendEffort('extra-die')} disabled={!!pendingDiceRoll}>{effortDiceBonus > 0 ? 'Cancelar uso y devolver moneda' : 'Gastar moneda: +1d6 a la próxima tirada'}</button>
            {#if lastRoll}
              <button class="secondary full" on:click={() => spendEffort('reroll')} disabled={!!pendingDiceRoll}>Gastar moneda: repetir última tirada</button>
            {/if}
          {/if}
        </section>
        {#if lastRoll}
          <section class="card roll-result" class:failure={lastRoll.result === 'Fracaso'} class:consequence={lastRoll.result === 'Éxito con consecuencia'} class:success={lastRoll.result === 'Éxito limpio'} class:critical={lastRoll.result === 'Éxito crítico'}>
            <div class="roll-result-heading">
              <div><span class="result-kicker">RESULTADO DE LA TIRADA</span><h2>{lastRoll.result}</h2></div>
              {#if lastRoll.approach}<span class="result-approach">{lastRoll.approach}</span>{/if}
            </div>
            <p class="result-description">{resultDescription(lastRoll.result)}</p>
            <div class="dice-results">{#each lastRoll.dice as die, i}<span class:kept={die === lastRoll.kept && (lastRoll.notation?.includes("kl1") ? die === Math.min(...lastRoll.dice) : die === Math.max(...lastRoll.dice))} class="die">{die}</span>{/each}</div>
            <div class="kept-result">Dado conservado: <strong>{lastRoll.kept}</strong></div>
            {#if lastRoll.critical}<p class="critical-reward">Éxito crítico: recuperas 1 punto de Voluntad.</p>{/if}
            {#if lastRoll.summary}<p class="muted">{lastRoll.summary}</p>{/if}
            {#if selectedMagicSpell && lastRoll.result !== 'Fracaso'}
              <p class="critical-reward">El conjuro se resuelve con el resultado normal de la tirada. Su magnitud no añade éxitos adicionales.</p>
            {:else if selectedMagicSpell}
              <p class="muted">El conjuro fracasó: se aplica el resultado normal de la tirada.</p>
            {/if}
          </section>
        {/if}
        <section class="card roll-history">
          <div class="history-heading"><div><h2>Registro de tiradas</h2><p class="muted">Se conservan las últimas 50 tiradas de este personaje en esta sala.</p></div><button class="secondary clear-history" on:click={clearRollHistory} disabled={!rollHistory.length}>Borrar registro</button></div>
          {#if rollHistory.length}
            <div class="history-list">
              {#each rollHistory as entry}
                <article class="history-entry">
                  <div class="history-meta"><strong>{entry.result}</strong><span>{entry.approach}</span><time>{new Date(entry.timestamp).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</time></div>
                  <div class="history-dice">{#each entry.dice as die}<span class:kept={die === entry.kept && (entry.notation?.includes('kl1') ? die === Math.min(...entry.dice) : die === Math.max(...entry.dice))} class="die small-die">{die}</span>{/each}<span class="history-kept">Conservado: {entry.kept}</span></div>
                </article>
              {/each}
            </div>
          {:else}
            <p class="muted">Todavía no hay tiradas registradas.</p>
          {/if}
          <div class="result-thresholds">
            <span><b>1–4</b> Fallo</span><span><b>5</b> Éxito con consecuencia</span><span><b>6</b> Éxito limpio</span><span><b>2 o más 6</b> Éxito crítico</span>
          </div>
        </section>
      {/if}
    </main>
  {:else if $isGM && activeTab === 'gm'}
    <main class="content gm-content">
      {#if activeTab === 'gm'}
      <div class="eyebrow">HERRAMIENTAS DEL NARRADOR</div>
      <h1>Controles</h1>
      <p class="muted">Configura las reglas de la partida y los controles del conflicto.</p>
      <section class="gm-conflict-section"><h2>Reglas de la partida</h2><section class="card gm-conflict-card"><div class="gm-control-block"><div class="gm-control-copy"><h3>Magia</h3><p>Activa o desactiva el uso de magia en esta partida. Al desactivarla, desaparece la sección de conjuros de las hojas y no se puede elegir «Iniciado en lo arcano» durante la creación de personajes.</p></div><button class="conflict-toggle-button" class:conflict-running={magicEnabled} on:click={() => setMagicEnabled(!magicEnabled)}>{magicEnabled ? 'Magia activada' : 'Magia desactivada'}</button></div></section></section>
      <section class="gm-conflict-section">
        <h2>1. Configurar el conflicto</h2>
        <section class="card gm-conflict-card">
          <div class="gm-control-block">
            <div class="gm-control-copy">
              <h3>Riesgo de la situación</h3>
              <p>Define cuánto perderá el personaje si fracasa una tirada con riesgo: Bajo (1), Medio (2) o Alto (3) puntos de Voluntad. Si se lanza un conjuro, se compara este nivel con el riesgo propio de su magnitud y se aplica el más alto.</p>
            </div>
            <div class="danger-levels">{#each ['Bajo', 'Medio', 'Alto'] as danger}<button class:active={gmTracker.conflict.danger === danger} class="secondary" on:click={() => setConflictDanger(danger)}>{danger}</button>{/each}</div>
          </div>
        </section>
      </section>
      <section class="gm-conflict-section">
        <h2>2. Activar el conflicto y la tirada con riesgo</h2>
        <section class="card gm-conflict-card">
          <div class="gm-control-block">
            <div class="gm-control-copy">
              <h3>Conflicto</h3>
              <p>Inicia el conflicto cuando la configuración esté lista. Al activarlo, se registra a los jugadores conectados como participantes. No hay rondas ni una duración fija: el Narrador decide cómo evoluciona la situación, cuándo pedir una tirada con riesgo y cuándo termina el conflicto.</p>
            </div>
            <button class="conflict-toggle-button" class:conflict-running={gmTracker.conflict.active} on:click={() => setConflictActive(!gmTracker.conflict.active)}>{gmTracker.conflict.active ? 'Terminar conflicto' : 'Iniciar conflicto'}</button>
          </div>
          <div class="gm-control-block">
            <div class="gm-control-copy">
              <h3>Tirada con riesgo</h3>
              <p>Activa esta opción para asignar el riesgo de la situación a la próxima tirada. Se combina con el riesgo propio de un conjuro y siempre se aplica el nivel más alto. Se consume al resolverse esa primera tirada.</p>
            </div>
            <button class="conflict-toggle-button" class:conflict-running={gmTracker.conflict.singleRollRisk?.active === true} on:click={() => setSingleRollRisk(!gmTracker.conflict.singleRollRisk?.active)}>{gmTracker.conflict.singleRollRisk?.active === true ? 'Cancelar tirada con riesgo' : 'Tirada con riesgo'}</button>
          </div>
          <p class="muted gm-conflict-status">{gmTracker.conflict.singleRollRisk?.active === true ? 'Tirada con riesgo pendiente: la asumirá quien realice la próxima tirada.' : (gmTracker.conflict.active ? 'Conflicto activo. Sin rondas: el narrador decide cuándo pedir tiradas con riesgo y cuándo termina.' : 'No hay un conflicto activo ni una tirada con riesgo pendiente.')}</p>
        </section>
      </section>

      {/if}
    </main>
  {:else if !$isGM && activeTab === 'magia'}
    <main class="content magic-content"><div class="eyebrow">CATÁLOGO DE CONJUROS</div><h1>Magia</h1>
      <p class="magic-intro">Selecciona los conjuros que tu personaje conoce. La magia siempre requiere una tirada y siempre implica riesgo. La magnitud fija el riesgo mínimo del conjuro: bajo, medio o alto. Si la situación tiene un riesgo mayor, se aplica el nivel más alto.</p>{#if !character.traits.includes('Iniciado en lo arcano')}<section class="card"><p>Para escoger conjuros necesitas tener el Rasgo <strong>Iniciado en lo arcano</strong>. Añádelo a tu personaje durante la creación o edición de la ficha.</p></section>{/if}
      <section class="card"><h2>Catálogo de conjuros</h2><p class="muted">Puedes añadir directamente cualquier conjuro del catálogo a tu personaje.</p>
        {#each [...new Set(MAGIC_CATALOG.map((spell) => spell.category))] as category}
          <div class="magic-catalog-group"><h3>{category}</h3>
            {#each MAGIC_CATALOG.filter((spell) => spell.category === category) as spell}
              <article class="catalog-spell"><h3>{spell.name}</h3><p>{spell.effect}</p><p class="muted">{magicMagnitudeLabel(spell.magnitude)} · Riesgo {spellRiskLevel(spell)}</p><p class="muted"><strong>Duración:</strong> {spellDuration(spell.name)}</p>
                {#if !character.traits.includes('Iniciado en lo arcano')}<button class="secondary" disabled>Requiere «Iniciado en lo arcano»</button>{:else if playerMagicRecord?.spells?.some((item) => item.id === spell.id)}<button class="secondary" disabled>Ya está en tu lista</button>{:else}<button on:click={() => addCatalogSpell(spell)}>Añadir a mi personaje</button>{/if}
              </article>
            {/each}
          </div>
        {/each}
      </section>
      {#if (playerMagicRecord?.spells || []).some((spell) => spell.source === 'catalog')}
        <section class="card"><h2>Mis conjuros</h2>{#each playerMagicRecord.spells.filter((spell) => spell.source === 'catalog') as spell}
          <article class="catalog-spell"><h3>{spell.name}</h3><p>{spell.effect}</p><p class="muted">{magicMagnitudeLabel(spell.magnitude)} · Riesgo {spellRiskLevel(spell)}</p><p class="muted"><strong>Duración:</strong> {spellDuration(spell.name)}</p><button class="secondary" on:click={() => removeCatalogSpell(spell.id)}>Quitar de mi lista</button></article>
        {/each}</section>
      {/if}
      <section class="card"><h2>Resolver la magia</h2><p>Todos los conjuros requieren una tirada normal, con las mismas reglas que cualquier otra acción. La magnitud no añade dados ni éxitos adicionales: determina el riesgo mínimo del conjuro. Truco simple: riesgo bajo (1); magia moderada: riesgo medio (2); magia extraordinaria: riesgo alto (3).</p><p>La magia siempre lleva riesgo, incluso cuando se utiliza fuera de un conflicto. Si la situación ya tiene un riesgo, se compara con el riesgo del conjuro y se aplica el nivel más alto. Solo se pierde Voluntad si la tirada fracasa (resultado 1–4).</p><p>Las monedas también conservan sus funciones de añadir 1d6 o repetir todos los dados.</p><p>La resistencia a los efectos de control mental se resuelve narrativamente según el resultado de la tirada y la situación, sin tirada opuesta independiente. Los conjuros no requieren concentración y puedes mantener varios simultáneamente.</p></section>
    </main>
  {:else if !$isGM && activeTab === 'pnj-importantes'}
    <main class="content player-important-npcs">
      <div class="eyebrow">PERSONAJES DE LA PARTIDA</div>
      <h1>Personajes importantes</h1>
      <section class="important-protagonists-section">
        <h2>Protagonistas</h2>
        {#if playerImportantMembers.length}
          <div class="important-protagonists-grid">
            {#each playerImportantMembers as player (player.id)}
              {@const protagonist = getPlayerCharacter(player)}
              <article class="important-protagonist-card">
                {#if protagonist?.portrait}<img src={protagonist.portrait} alt="Retrato de {protagonist.name || 'personaje'}" />{/if}
                <div class="important-protagonist-copy">
                  <h3>{protagonist?.name || player.name || 'Personaje'}</h3>
                  {#if protagonist?.concept}<p>{protagonist.concept}</p>{/if}
                  {#if protagonist?.appearance}<p class="important-protagonist-appearance">{protagonist.appearance}</p>{/if}
                </div>
              </article>
            {/each}
          </div>
        {:else}
          <p class="muted">Todavía no hay protagonistas con personajes creados en la sala.</p>
        {/if}
      </section>
      <section class="important-others-section">
        <h2>Otros personajes</h2>
      {#if sharedGmNpcs.some((entry) => !entry.hidden)}
        <div class="gm-npc-list">
          {#each sharedGmNpcs.filter((entry) => !entry.hidden) as entry (entry.id)}
            <article class="gm-npc-card">
              <div class="gm-npc-heading">
                <div><small>Otro personaje</small><h3>{entry.npc.name}</h3></div>
              </div>
              <div class="gm-npc-details"><section><h4>Aspecto</h4><p>{entry.npc.appearance}</p></section><section><h4>Carácter</h4><p>{entry.npc.personality}</p></section></div>
            </article>
          {/each}
        </div>
      {:else}
        <section class="card"><p class="muted">El narrador todavía no ha compartido otros personajes.</p></section>
      {/if}
      </section>
    </main>
  {:else if $isGM && activeTab === 'mapa'}
    <main class="content gm-content city-map-content">
      <CityMap isGM={true} />
    </main>
  {:else if !$isGM && activeTab === 'mapa' && cityMapShared}
    <main class="content gm-content city-map-content">
      <CityMap isGM={false} />
    </main>
  {:else if !$isGM && activeTab === 'notas'}
    <main class="content notes-content">
      <div class="eyebrow">CUADERNO DE PARTIDA</div>
      <h1>Notas</h1>
      <p class="notes-intro">Anota pistas, nombres, lugares, acontecimientos o cualquier detalle importante de la partida. Tus notas se guardan automáticamente y quedan asociadas a tu jugador.</p>
      <section class="card">
        <label for="player-notes">Mis notas</label>
        <textarea id="player-notes" class="player-notes" bind:value={character.notes} on:input={updateCharacter} placeholder="Escribe aquí tus notas de la partida..." rows="18"></textarea>
        <small class="muted">Guardado automático.</small>
      </section>
    </main>
  {:else if $isGM && activeTab === 'pnj-fichas'}
    <main class="content gm-content gm-character-sheets-content">
      <div class="eyebrow">FICHAS DE LA PARTIDA</div>
      <h1>Hojas de personaje</h1>
      {#if partyMembers.length}
        <section class="gm-sheet-picker" aria-label="Seleccionar personaje">
          {#each partyMembers as player (player.id)}
            {@const sheetCharacter = getPlayerCharacter(player)}
            <button type="button" class:active={selectedPlayerId === player.id} on:click={() => { selectedPlayerId = player.id; gmSheetApproach = ''; gmSheetTrait = ''; gmSheetEquipmentIds = []; gmSheetLastRoll = null; gmSheetSelectedSpellId = ''; gmSheetEffortBonus = 0; gmSheetError = ''; }}>
              <strong>{sheetCharacter?.name || player.name || 'Personaje sin nombre'}</strong>
              <small>{player.name || 'Jugador'}</small>
            </button>
          {/each}
        </section>
        {#if gmSheetCharacter?.created}
          <PlayerCharacterSheet
            character={gmSheetCharacter}
            states={gmSheetStates}
            activeStates={gmSheetStates}
            onToggleState={(stateName) => toggleState(selectedPlayerId, stateName)}
            selectedEquipmentIds={gmSheetSelectedEquipment}
            onToggleEquipment={(itemId) => { gmSheetEquipmentIds = gmSheetEquipmentIds.includes(itemId) ? [] : [itemId]; }}
            conflictActive={!!gmTracker.conflict?.active && (!Array.isArray(gmTracker.conflict?.participantIds) || gmTracker.conflict.participantIds.includes(selectedPlayerId))}
            effortCoins={gmSheetEffortCoins}
            spells={gmSheetSpells}
            magicEnabled={magicEnabled}
            catalogSpells={MAGIC_CATALOG}
            selectedSpellId={gmSheetSelectedSpellId}
            canAddSpells={false}
            onSelectSpell={(id) => { gmSheetSelectedSpellId = gmSheetSelectedSpellId === id ? '' : id; gmSheetError = ''; }}
            onAddSpell={() => {}}
            {traitLabel}
            {equipmentDisplayName}
            traitDescription={(trait) => trait.startsWith('Conocedor de ') ? 'Conocimientos y experiencia en ' + trait.slice('Conocedor de '.length) + '.' : gmSheetCharacter.customTraits?.[trait] || TRAIT_DESCRIPTIONS[trait]?.long || TRAIT_DESCRIPTIONS[trait]?.short || 'Rasgo personalizado acordado con el Narrador.'}
            selectedApproach={gmSheetApproach}
            approachSelected={!!gmSheetApproach}
            selectedTrait={gmSheetTrait}
            rollModifier={gmSheetModifier}
            onSelectRollModifier={(modifier) => { gmSheetModifier = gmSheetModifier === modifier ? 'normal' : modifier; }}
            dicePool={gmSheetDicePool}
            forcedLowRoll={gmSheetForcedLow}
            effortDiceBonus={gmSheetEffortBonus}
            pendingRoll={!!pendingDiceRoll}
            rollError={gmSheetError}
            lastRoll={gmSheetLastRoll}
            onSelectApproach={(name) => { gmSheetApproach = gmSheetApproach === name ? '' : name; }}
            onSelectTrait={(name) => { gmSheetTrait = gmSheetTrait === name ? '' : name; }}
            onRoll={rollGmSheetDice}
            onSpendEffort={spendGmSheetEffort}
            onAdjustWill={adjustGmSheetWill}
            onAdjustEffort={adjustGmSheetEffort}
            onEdit={() => {}}
            onSaveCharacter={() => {}}
            onDeleteSavedCharacter={() => {}}
            onUploadPortrait={() => {}}
            onRemovePortrait={() => {}}
            showManagementActions={false}
          />
        {:else}
          <section class="card"><p class="muted">Selecciona un personaje con una ficha creada para visualizarla.</p></section>
        {/if}
      {:else}
        <section class="card"><p class="muted">Todavía no hay personajes creados en la sala.</p></section>
      {/if}
    </main>
  {:else if $isGM && activeTab === 'pnj'}
    <main class="content gm-content">
      <div class="eyebrow">HERRAMIENTAS DEL NARRADOR</div>
      <h1>Personajes importantes</h1>
      <section class="important-protagonists-section">
        <h2>Protagonistas</h2>
        {#if partyMembers.length}
          <div class="important-protagonists-grid">
            {#each partyMembers as player (player.id)}
              {@const protagonist = getPlayerCharacter(player)}
              <article class="important-protagonist-card">
                {#if protagonist?.portrait}<img src={protagonist.portrait} alt="Retrato de {protagonist.name || 'personaje'}" />{/if}
                <div class="important-protagonist-copy">
                  <h3>{protagonist?.name || player.name || 'Personaje'}</h3>
                  {#if protagonist?.concept}<p>{protagonist.concept}</p>{/if}
                  {#if protagonist?.appearance}<p class="important-protagonist-appearance">{protagonist.appearance}</p>{/if}
                </div>
              </article>
            {/each}
          </div>
        {:else}
          <p class="muted">Todavía no hay protagonistas con personajes creados en la sala.</p>
        {/if}
      </section>
      <section class="important-others-section">
        <h2>Otros personajes</h2>
        <h3>Personajes importantes guardados ({sharedGmNpcs.length})</h3>
        {#if sharedGmNpcs.length}
          <div class="gm-npc-list">
            {#each sharedGmNpcs as entry (entry.id)}
              <article class="gm-npc-card" class:gm-npc-hidden={entry.hidden}>
                <div class="gm-npc-heading">
                  <div><small>{entry.hidden ? 'Oculto para jugadores' : 'Visible para jugadores'}</small><h3>{entry.npc.name}</h3></div>
                  <div class="gm-npc-actions">
                    <button class="secondary" disabled={gmNpcShareBusy} on:click={() => setGmNpcHidden(entry.id, !entry.hidden)}>{entry.hidden ? 'Mostrar' : 'Ocultar'}</button>
                    <button class="secondary danger-button" disabled={gmNpcShareBusy} on:click={() => deleteGmNpc(entry.id)}>Eliminar</button>
                  </div>
                </div>
                <div class="gm-npc-details"><section><h4>Aspecto</h4><p>{entry.npc.appearance}</p></section><section><h4>Carácter</h4><p>{entry.npc.personality}</p></section></div>
              </article>
            {/each}
          </div>
        {:else}
          <p class="muted">Todavía no has guardado personajes importantes.</p>
        {/if}
      </section>
      <section class="card gm-npc-settings">
          <h3>Generación de personajes importantes</h3>
          <label for="gm-npc-genre">Ambientación</label>
          <select id="gm-npc-genre" bind:value={selectedGmNpcGenre} on:change={changeGmNpcGenre}>
            {#each GM_NPC_GENRES as genre}
              <option value={genre.id}>{genre.label}</option>
            {/each}
          </select>
          <p class="muted">Al cambiar la ambientación, se genera un nuevo personaje. Guarda los que quieras conservar antes de generar otro.</p>
        </section>
        <p class="muted">Genera un personaje cada vez, ajusta sus datos y guárdalo en la lista de Personajes importantes. Después podrás generar otro sin perder los anteriores.</p>
      <section class="card gm-npc-section">
        {#if gmNpcCharacters[0]}
          {@const npc = gmNpcCharacters[0]}
          <article class="gm-npc-card">
            <div class="gm-npc-heading">
              <div class="gm-npc-title"><small>{GM_NPC_GENRES.find((item) => item.id === selectedGmNpcGenre)?.label} · Generador de PNJ</small></div>
              <div class="gm-npc-actions">
                <button class="secondary gm-npc-reroll" aria-label="Generar otro personaje completo" title="Generar otro personaje completo" on:click={() => rerollGmNpc(0)}>↻</button>
                <button class="secondary gm-npc-share" disabled={gmNpcShareBusy} on:click={saveCurrentGmNpc}>{gmNpcShareBusy ? 'Guardando…' : 'Guardar en Personajes importantes'}</button>
              </div>
            </div>
            <div class="gm-npc-field">
              <label for="gm-npc-gender">Sexo</label>
              <select id="gm-npc-gender" value={npc.nameGender || 'masculine'} on:change={(event) => changeGmNpcGender(0, event.currentTarget.value === 'feminine' ? 'feminine' : 'masculine')}>
                <option value="masculine">Hombre</option>
                <option value="feminine">Mujer</option>
              </select>
            </div>
            <div class="gm-npc-field">
              <div class="gm-npc-field-heading"><label for="gm-npc-name">Nombre</label><button type="button" class="secondary gm-npc-field-reroll" on:click={() => rerollGmNpcName(0)}>🎲 Nombre</button></div>
              <input id="gm-npc-name" value={npc.name} on:input={(event) => { gmNpcCharacters[0].name = event.currentTarget.value; updateGmNpc(); }} />
            </div>
            <div class="gm-npc-details">
              <section class="gm-npc-field"><div class="gm-npc-field-heading"><label for="gm-npc-appearance">Aspecto</label><button type="button" class="secondary gm-npc-field-reroll" on:click={() => rerollGmNpcAppearance(0)}>🎲 Aspecto</button></div><textarea id="gm-npc-appearance" rows="3" value={npc.appearance} on:input={(event) => { gmNpcCharacters[0].appearance = event.currentTarget.value; updateGmNpc(); }}></textarea></section>
              <section class="gm-npc-field"><div class="gm-npc-field-heading"><label for="gm-npc-personality">Personalidad / carácter</label><button type="button" class="secondary gm-npc-field-reroll" on:click={() => rerollGmNpcPersonality(0)}>🎲 Personalidad</button></div><textarea id="gm-npc-personality" rows="3" value={npc.personality} on:input={(event) => { gmNpcCharacters[0].personality = event.currentTarget.value; updateGmNpc(); }}></textarea></section>
            </div>
          </article>
        {/if}
      </section>

    </main>
  {:else if $isGM && activeTab === 'pnj-notas'}
    <main class="content gm-content">
      <div class="eyebrow">HERRAMIENTAS DEL NARRADOR</div>
      <h1>Notas del narrador</h1>
      <p class="notes-intro">Notas privadas del narrador. Cada nota se guarda con su fecha y hora, y las más recientes aparecen primero.</p>
      <section class="card gm-npc-notes">
        <label for="gm-npc-note-draft">Nueva nota</label>
        <textarea id="gm-npc-note-draft" rows="5" bind:value={gmNpcNoteDraft} placeholder="Anota aquí ideas, detalles o información de la partida..."></textarea>
        <div class="gm-notes-actions"><button type="button" on:click={saveGmNpcNote} disabled={!gmNpcNoteDraft.trim()}>Guardar nota</button></div>
      </section>
      <section class="gm-saved-notes" aria-label="Notas guardadas">
        <h2>Notas guardadas <span>{gmNpcNotes.length}</span></h2>
        {#if gmNpcNotes.length === 0}
          <p class="muted">Todavía no has guardado ninguna nota.</p>
        {:else}
          {#each gmNpcNotes as note (note.id)}
            <article class="card gm-saved-note">
              <header><time datetime={new Date(note.savedAt).toISOString()}>{formatGmNpcNoteDate(note.savedAt)}</time><button type="button" class="secondary gm-note-delete" aria-label="Eliminar nota" on:click={() => deleteGmNpcNote(note.id)}>Eliminar</button></header>
              <p>{note.text}</p>
            </article>
          {/each}
        {/if}
      </section>
    </main>
  {:else if !$isGM && activeTab === 'notas'}
    <main class="content player-notes-content">
      <div class="eyebrow">NOTAS PERSONALES</div>
      <h1>Notas</h1>
      <p class="notes-intro">Estas notas son privadas y solo tú puedes verlas. Se guardan automáticamente mientras escribes.</p>
      <section class="card">
        <label for="player-personal-notes">Tus notas</label>
        <textarea id="player-personal-notes" class="player-personal-notes" rows="18" bind:value={playerNotes} on:input={savePlayerNotes} placeholder="Escribe aquí tus notas de la partida..."></textarea>
        <small class="sync-note">Guardado automático activado.</small>
      </section>
    </main>
  {:else if activeTab === 'registro'}
    <main class="content session-log-content">
      <div class="eyebrow">HISTORIAL DE PARTIDA</div><h1>Registro</h1>
      <p class="muted">Consulta las tiradas y los cambios de recursos registrados durante la sesión.</p>
      <div class="session-log-actions">
        <button class="primary-button" on:click={copySessionLog} disabled={!sessionLog.some(entry => $isGM || entry.playerId === $currentPlayerId)}>Copiar registro</button>
        <button class="secondary" on:click={clearSessionLog} disabled={!sessionLog.some(entry => $isGM || entry.playerId === $currentPlayerId)}>Limpiar registro</button>
        {#if sessionLogCopyStatus}<span class="muted" role="status">{sessionLogCopyStatus}</span>{/if}
      </div>
      {#if sessionLog.filter(entry => !$isGM ? entry.playerId === $currentPlayerId : true).length}
        <div class="session-log-list">
          {#each sessionLog.filter(entry => !$isGM ? entry.playerId === $currentPlayerId : true) as entry (entry.id)}
            <article class="session-log-entry log-{entry.type}">
              <div class="session-log-heading"><strong>{entry.title}</strong><time>{new Date(entry.timestamp).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</time></div>
              {#if $isGM}<small class="session-log-player">{entry.playerName}</small>{/if}
              <p>{entry.detail}</p>
              {#if entry.result}<span class="session-log-result">{entry.result}</span>{/if}
              {#if entry.dice?.length}<div class="history-dice">{#each entry.dice as die}<span class="die small-die">{die}</span>{/each}<span class="history-kept">Conservado: {entry.kept}</span></div>{/if}
            </article>
          {/each}
        </div>
      {:else}<section class="card"><p class="muted">Todavía no hay actividad registrada en esta sesión.</p></section>{/if}
    </main>
  {:else if activeTab === 'reglamento'}
    <main class="content rules-content">
      <div class="eyebrow">SISTEMA DE JUEGO</div>
      <h1>Reglamento MIMPROV</h1>
      <p class="rules-intro">Reglamento completo del sistema. Consulta las reglas de creación, resolución de acciones y dirección de juego durante la partida.</p>
      <section class="intro" id="reglas"><div class="kicker">MIMPROV · Manual</div><h2>Reglas del juego</h2><p>Este manual reúne las reglas necesarias para crear personajes y resolver las situaciones de la partida. La ficción determina qué es posible; las tiradas establecen qué ocurre cuando el resultado es incierto y tiene consecuencias relevantes.</p></section>
      
      <section class="section" id="como-jugar"><div class="kicker">01 · La experiencia de juego</div><h2>Cómo se juega</h2>
      <p>MIMPROV es un juego de rol narrativo minimalista y genérico. Sus reglas sirven para contar historias de distintos géneros y ambientaciones, pero no establecen un mundo, un tono ni una temática determinados. El grupo decide qué historia quiere jugar y utiliza las reglas cuando una acción incierta puede cambiar lo que sucede.</p>
      <p>Durante la partida, los jugadores describen las acciones de sus personajes y el Narrador presenta las situaciones, interpreta a los demás personajes y determina las consecuencias de lo que ocurre. Cuando una acción tiene un resultado incierto y consecuencias relevantes, se resuelve mediante una tirada de dados.</p>
      <p>El objetivo no es superar una dificultad numérica, sino descubrir cómo cambia la situación a partir de las decisiones de los personajes y los resultados obtenidos.</p></section>
      
      <section class="section" id="empezar"><div class="kicker">02 · Primeros pasos</div><h2>Creación de personajes</h2>
      <p>Para jugar necesitas personajes, una persona que actúe como Narrador y dados de seis caras (d6). Cada personaje se construye a partir de un Arquetipo, un Concepto, sus Enfoques, sus Rasgos, su equipo y su Voluntad.</p>
      <ol class="steps">
      <li><div><b>Elige un Arquetipo.</b><br>El Arquetipo aporta 2 puntos de Enfoque, uno en cada uno de dos Enfoques, y 2 Rasgos fijos.</div></li>
      <li><div><b>Define el Concepto.</b><br>Escribe una frase que explique quién es tu personaje, qué lo caracteriza y qué guía sus acciones. El Arquetipo y el Concepto forman juntos su identidad y determinan cuándo puede gastar monedas de esfuerzo.</div></li>
      <li><div><b>Completa tus Enfoques.</b><br>Distribuye los 2 puntos restantes libremente entre los cuatro Enfoques. Puedes asignarlos ambos a un mismo Enfoque o repartirlos. Ningún Enfoque puede superar 2 y comienzas con 4 puntos en total.</div></li>
      <li><div><b>Completa tus Rasgos.</b><br>Conserva los 2 Rasgos fijos del Arquetipo y elige otros 2 de la lista disponible. «Iniciado en lo arcano» es una opción adicional, no un Rasgo fijo de ningún Arquetipo.</div></li>
      <li><div><b>Recibe tu equipo.</b><br>Obtienes los tres objetos asociados a cada uno de tus cuatro Rasgos elegidos.</div></li>
      <li><div><b>Anota tus recursos.</b><br>Comienzas con 4 puntos de Voluntad y recibes 3 monedas de esfuerzo al inicio de cada sesión.</div></li>
      </ol>
      <div class="callout">Cuando intentes algo incierto y con consecuencias relevantes, describe tu acción, acuerda un Enfoque con el Narrador y construye tu reserva de dados.</div></section>
      
      <section class="section" id="personaje"><div class="kicker">03 · Tu protagonista</div><h2>Arquetipos</h2>
      <p>El Arquetipo describe el tipo general de protagonista que quieres interpretar. No es una profesión ni limita la historia del personaje. Junto con el Concepto, ayuda a definir su identidad y permite determinar si una acción está suficientemente relacionada con él como para gastar monedas de esfuerzo. La relación debe tener sentido en la ficción y se acuerda con el Narrador.</p>
      <div class="grid2">
      <article class="card"><h3>Valiente</h3><p>Se enfrenta a los peligros sin retroceder. Actúa con decisión cuando otros dudan, soporta la presión y está dispuesto a ponerse en riesgo para proteger o defender aquello que considera importante.</p><p><b>Enfoques:</b> Tenacidad 1, Instinto 1.</p><p><b>Rasgos fijos:</b> Peleador, Superviviente.</p></article>
      <article class="card"><h3>Místico</h3><p>Se interesa por lo oculto, lo inexplicable y las fuerzas que escapan a la comprensión cotidiana. Observa señales, busca significados y conoce prácticas, tradiciones o saberes poco comunes.</p><p><b>Enfoques:</b> Disciplina 1, Instinto 1.</p><p><b>Rasgos fijos:</b> Observador, Conocedor de…</p></article>
      <article class="card"><h3>Investigador</h3><p>Se dedica a descubrir respuestas mediante el estudio, la observación y el análisis. Reúne información, examina pruebas, reconstruye acontecimientos y conecta indicios para comprender lo ocurrido.</p><p><b>Enfoques:</b> Disciplina 1, Ingenio 1.</p><p><b>Rasgos fijos:</b> Investigador, Conocedor de…</p></article>
      <article class="card"><h3>Atlético</h3><p>Destaca por su preparación física y el dominio de su cuerpo. Confía en su fuerza, coordinación, velocidad y resistencia para superar obstáculos y realizar esfuerzos exigentes.</p><p><b>Enfoques:</b> Tenacidad 1, Instinto 1.</p><p><b>Rasgos fijos:</b> Atlético, Superviviente.</p></article>
      <article class="card"><h3>Sociable</h3><p>Se desenvuelve con facilidad entre otras personas. Sabe comunicarse, generar confianza, negociar y reunir voluntades para alcanzar objetivos compartidos.</p><p><b>Enfoques:</b> Disciplina 1, Ingenio 1.</p><p><b>Rasgos fijos:</b> Persuasivo, Liderazgo.</p></article>
      </div></section>
      
      <section class="section" id="enfoques"><div class="kicker">04 · Cómo afrontas los desafíos</div><h2>Enfoques</h2>
      <p>Los Enfoques describen cómo aborda un personaje una situación, no qué conocimientos o habilidades posee. Antes de tirar, describe lo que quieres hacer y propone el Enfoque que mejor represente tu manera de intentarlo. El jugador y el Narrador acuerdan cuál corresponde.</p>
      <div class="grid2">
      <article class="card"><h3>Tenacidad</h3><p>Imponerse a una situación y seguir adelante pese a la oposición, el dolor o la adversidad. Es la fuerza de voluntad convertida en acción.</p></article>
      <article class="card"><h3>Disciplina</h3><p>Actuar con calma y cuidado, buscando la precisión y evitando errores. Cada movimiento se realiza de manera medida y deliberada.</p></article>
      <article class="card"><h3>Instinto</h3><p>Actuar antes de que la situación cambie o de que alguien pueda reaccionar. Es la velocidad de movimiento y respuesta.</p></article>
      <article class="card"><h3>Ingenio</h3><p>Encontrar caminos alternativos, aprovechar las circunstancias y descubrir soluciones que otros podrían pasar por alto.</p></article>
      </div>
      <div class="callout gold">Cada punto que tengas en el Enfoque utilizado aporta 1d6 a tu reserva. Puedes utilizar cualquier Enfoque, incluso si tienes 0 puntos en él.</div></section>
      
      <section class="section" id="rasgos"><div class="kicker">05 · Lo que sabes hacer</div><h2>Rasgos</h2>
      <p>Los Rasgos representan aquello que un personaje sabe hacer especialmente bien gracias a su experiencia, entrenamiento o conocimientos. Si un Rasgo resulta directamente relevante para la acción, aporta 1d6 adicional. Solo puedes aplicar un Rasgo por tirada.</p>
      <p>Al escoger un Rasgo recibes también sus tres objetos de equipo sugeridos. Cuando uno de esos objetos resulta pertinente para la acción y está disponible, aporta 1d6 adicional. Solo puedes utilizar un objeto por tirada: no se pueden combinar varios objetos para sumar dados, aunque más de uno pudiera contribuir a la acción.</p>
      <p>Algunos Rasgos dependen de herramientas o armas concretas. Espadachín, Maestro Chasquilla y Tirador requieren disponer del equipo adecuado para poder utilizarse. Si no tienes a mano el objeto necesario, no puedes utilizar ese Rasgo ni recibir su dado adicional.</p>
      <p>También puedes elegir un Rasgo personalizado, describiendo la especialidad y las situaciones en que resulta aplicable. Su nombre y sus límites deben acordarse con el Narrador. Un Rasgo personalizado no concede equipo automático, por lo que los objetos necesarios deben anotarse por separado. «Iniciado en lo arcano» es opcional y permite adquirir y lanzar conjuros cuando la ambientación incluye magia.</p>
      <div class="trait"><h3>Atlético</h3><p>Puedes correr, saltar, trepar, nadar y soportar esfuerzos físicos prolongados.</p><p class="equipment">Equipo: cuerda, guantes de agarre y botella de agua.</p></div>
      <div class="trait"><h3>Conocedor de…</h3><p>Dominas un área de conocimiento especializada. Puedes reconocer elementos, comprender información y recordar datos o procedimientos relacionados con esa materia.</p><p class="equipment">Equipo: cuaderno de referencia, instrumento de medición propio del campo y kit básico de trabajo de la especialidad.</p></div>
      <div class="trait"><h3>Espadachín <span class="tag">Requiere arma</span></h3><p>Te has entrenado en combate cuerpo a cuerpo con armas: mantener la guardia, parar ataques, esquivar y golpear. Tu entrenamiento se basa en el uso de un arma adecuada; sin ella no puedes utilizar este Rasgo.</p><p class="equipment">Equipo: espada, escudo y vaina. Para utilizar el Rasgo necesitas un arma apropiada; el escudo y la vaina son equipo complementario.</p></div>
      <div class="trait"><h3>Furtivo</h3><p>Sabes ocultarte, evitar la detección, aprovechar las sombras y abrir aquello que permanece cerrado.</p><p class="equipment">Equipo: capa con capucha, ropa oscura y herramientas de apertura sencillas.</p></div>
      <div class="trait"><h3>Iniciado en lo arcano <span class="tag">Opcional</span></h3><p>Has comenzado a estudiar o practicar las artes arcanas. Reconoces símbolos, tradiciones y principios mágicos, y sabes realizar conjuros cuando la ambientación permite la magia.</p><p class="equipment">Equipo: cuaderno o grimorio arcano, foco mágico y componentes rituales.</p></div>
      <div class="trait"><h3>Intimidante</h3><p>Tu presencia impone respeto o temor; puedes conseguir que otros duden, retrocedan o cedan.</p><p class="equipment">Equipo: vestimenta intimidante, insignia o símbolo de autoridad y accesorio amenazante.</p></div>
      <div class="trait"><h3>Investigador</h3><p>Sigues pistas, interrogas testigos, comparas declaraciones, descubres mentiras y conectas indicios.</p><p class="equipment">Equipo: libreta de campo, bolsitas para guardar evidencias y tablero portátil de pistas.</p></div>
      <div class="trait"><h3>Liderazgo</h3><p>Coordinas grupos, distribuyes tareas, mantienes la moral y das órdenes en momentos de confusión.</p><p class="equipment">Equipo: distintivo o prenda que identifique al grupo, silbato o cuerno de señales y mapa o plano con anotaciones.</p></div>
      <div class="trait"><h3>Maestro Chasquilla <span class="tag">Requiere herramientas</span></h3><p>Sabes reparar, construir, modificar y desarmar objetos y mecanismos. Detectas fallas y reconoces cómo abordar un trabajo. Tu capacidad depende de utilizar herramientas adecuadas para la tarea; sin ellas no puedes utilizar este Rasgo.</p><p class="equipment">Equipo: juego de herramientas manuales, alicates y cinta métrica. Debes tener a mano las herramientas apropiadas para el trabajo que intentas realizar.</p></div>
      <div class="trait"><h3>Observador</h3><p>Percibes detalles fuera de lugar y detectas movimientos, sonidos o señales que otros pasan por alto. Observas lo que ocurre, pero no interpretas indicios ni reconstruyes hechos: eso corresponde a Investigador.</p><p class="equipment">Equipo: lupa, linterna y espejo de inspección.</p></div>
      <div class="trait"><h3>Peleador</h3><p>Sabes combatir sin armas: golpear, esquivar, sujetar y resistir ataques con tu propio cuerpo.</p><p class="equipment">Equipo: guantes de combate, vendas para las manos y protector corporal ligero.</p></div>
      <div class="trait"><h3>Persuasivo</h3><p>Sabes negociar, convencer, tranquilizar y conseguir la cooperación de otras personas mediante el diálogo.</p><p class="equipment">Equipo: vestimenta apropiada para negociar, documento o credencial de presentación y objeto de intercambio o cortesía.</p></div>
      <div class="trait"><h3>Sanador</h3><p>Sabes atender heridas, estabilizar a personas, reconocer síntomas y aplicar cuidados. Puedes prestar primeros auxilios y tratar lesiones dentro de tus conocimientos; los procedimientos complejos requieren instrumental y suministros adecuados.</p><p class="equipment">Equipo: botiquín, vendas y apósitos, instrumental médico básico.</p></div>
      <div class="trait"><h3>Superviviente</h3><p>Sabes mantenerte con vida en condiciones adversas: encontrar refugio, conseguir agua y alimento, orientarte y soportar entornos hostiles. Puedes aprovechar los recursos disponibles y reconocer los peligros del entorno.</p><p class="equipment">Equipo: mochila, cantimplora y kit básico de campamento.</p></div>
      <div class="trait"><h3>Tirador <span class="tag">Requiere arma y munición</span></h3><p>Tienes buen ojo y pulso firme. Sabes apuntar, calcular distancias y acertar utilizando armas de proyectiles. Tu técnica requiere un arma de proyectiles adecuada y su munición; si te falta cualquiera de los dos, no puedes utilizar este Rasgo.</p><p class="equipment">Equipo: arco, carcaj y flechas. Debes disponer del arma y de munición compatible para utilizar el Rasgo.</p></div>
      </section>
      
      <section class="section" id="equipo"><div class="kicker">06 · Herramientas y recursos</div><h2>Equipo</h2>
      <p>El equipo comprende los objetos que lleva consigo el personaje y que le permiten ejercer sus especialidades durante la aventura. Como cada personaje comienza con cuatro Rasgos, dispone inicialmente de cuatro conjuntos de equipo, correspondientes a los objetos sugeridos por cada uno.</p>
      <p>Los objetos pueden utilizarse siempre que la situación lo permita. El Narrador determina si un objeto es adecuado, está a mano o si las circunstancias impiden utilizarlo. Un objeto puede perderse, romperse, agotarse o quedar fuera del alcance del personaje.</p>
      <div class="callout gold">Cuando un objeto resulta directamente pertinente para una acción y está disponible, aporta 1d6 adicional a la reserva. Solo se puede utilizar un objeto por tirada. No se pueden combinar varios objetos para obtener dados adicionales.</div></section>
      
      <section class="section" id="tiradas"><div class="kicker">07 · Resolver acciones</div><h2>Tiradas</h2>
      <p>Realizas una tirada cuando intentas una acción cuyo resultado es incierto y puede tener consecuencias relevantes para la historia. El jugador describe lo que quiere conseguir y cómo lo hará; luego acuerda con el Narrador el Enfoque y el Rasgo que correspondan.</p>
      <h3>Construir la reserva</h3>
      <div class="grid2">
      <article class="card"><h3>Enfoque</h3><p>Un dado por cada punto del Enfoque utilizado.</p></article>
      <article class="card"><h3>Rasgo</h3><p>+1d6 si un Rasgo está directamente relacionado con la acción. Solo uno por tirada.</p></article>
      <article class="card"><h3>Objeto</h3><p>+1d6 por un objeto pertinente y disponible. Solo uno por tirada.</p></article>
      <article class="card"><h3>Ayuda y circunstancias</h3><p>Se añaden o restan dados cuando corresponda por Ayuda, Ventaja, Desventaja, Estados o monedas de esfuerzo.</p></article>
      </div>
      <div class="formula">1d6 por punto de Enfoque + modificadores aplicables</div>
      <p>Lanza todos los dados de la reserva y conserva el resultado más alto. Si la reserva queda en cero o menos, lanza 2d6 y conserva el resultado menor.</p>
      <h3>Interpretar el resultado</h3>
      <div class="grid2">
      <article class="card"><h3>6 · Éxito limpio</h3><p>Consigues lo que intentabas sin una complicación adicional.</p></article>
      <article class="card"><h3>5 · Éxito con consecuencia</h3><p>Consigues lo que buscabas, pero aparece una complicación narrativa o un Estado cuando la ficción lo justifique.</p></article>
      <article class="card"><h3>1–4 · Fracaso</h3><p>No consigues lo que intentabas. Si la acción tenía Riesgo establecido, pierdes la Voluntad correspondiente. El Narrador puede asignar un Estado si la ficción lo justifica.</p></article>
      <article class="card"><h3>Dos o más 6 · Crítico</h3><p>Obtienes un resultado especialmente favorable y recuperas 1 punto de Voluntad, sin superar tu máximo de 4.</p></article>
      </div>
      <p>El éxito con consecuencia no es un fracaso: el personaje consigue su objetivo, aunque deba afrontar una complicación. Los Estados tampoco se aplican automáticamente por cualquier resultado negativo; dependen de lo que tenga sentido en la situación.</p></section>
      
      <section class="section" id="esfuerzo"><div class="kicker">08 · Superar los límites</div><h2>Monedas de esfuerzo</h2>
      <p>Las monedas de esfuerzo permiten superar los límites habituales en acciones relacionadas con el Arquetipo o el Concepto. Cada personaje recibe 3 monedas al inicio de cada sesión. Se renuevan al comenzar una nueva sesión, independientemente de cuántas hayan quedado de la anterior.</p>
      <p>Para utilizarlas, el jugador explica brevemente cómo la acción se relaciona con su Arquetipo o Concepto. El Narrador determina si esa relación resulta pertinente para la ficción.</p>
      <div class="trait"><h3>Aumentar el esfuerzo</h3><p>Antes de realizar una tirada, gasta una moneda para añadir 1d6 a la reserva. Al hacerlo, ignoras temporalmente la condición de Abrumado y no adquieres ningún Estado por utilizar esta opción.</p></div>
      <div class="trait"><h3>Forzar una nueva oportunidad</h3><p>Después de conocer el resultado, gasta una moneda para volver a lanzar todos los dados de la tirada. Al repetir, ignoras las penalizaciones de Estados y Desventaja, pero debes aceptar el nuevo resultado y adquieres el Estado asociado al Enfoque utilizado. Si estás Abrumado, repites los 2d6 y conservas el resultado menor.</p></div>
      <div class="trait"><h3>Amortiguar el Riesgo</h3><p>Después de conocer un fracaso, puedes gastar monedas para reducir la pérdida de Voluntad provocada por el Riesgo. Cada moneda reduce en 1 punto la pérdida. Solo se gastan las monedas que efectivamente reduzcan esa pérdida.</p></div></section>
      
      <section class="section" id="riesgos"><div class="kicker">09 · El coste de fracasar</div><h2>Riesgos</h2>
      <p>El Riesgo determina cuánta Voluntad pierde un personaje cuando fracasa, es decir, cuando obtiene un resultado entre 1 y 4. No mide la dificultad de la acción, sino la gravedad de sus posibles consecuencias.</p>
      <p>En las acciones normales, el Narrador establece el nivel de Riesgo según lo que podría ocurrir si el personaje fracasa. En la magia, cada conjuro tiene un Riesgo mínimo determinado por su magnitud. Si la situación presenta un Riesgo superior, se aplica el nivel más alto entre ambos.</p>
      <div class="tablewrap"><table><thead><tr><th>Nivel de Riesgo</th><th>Pérdida de Voluntad al fracasar</th></tr></thead><tbody><tr><td>Riesgo bajo</td><td>1 punto</td></tr><tr><td>Riesgo medio</td><td>2 puntos</td></tr><tr><td>Riesgo alto</td><td>3 puntos</td></tr></tbody></table></div>
      <div class="callout gold">El Riesgo debe conocerse antes de realizar la tirada. El jugador sabe así qué puede perder si fracasa y puede decidir si desea asumirlo o utilizar monedas de esfuerzo para amortiguar la pérdida después de conocer el resultado.</div></section>
      
      <section class="section" id="conflictos"><div class="kicker">10 · Oposición sostenida</div><h2>Conflictos</h2>
      <p>Un Conflicto es una situación de oposición sostenida y peligrosa en la que los personajes intentan superar a un adversario, una amenaza o una circunstancia peligrosa. Puede representar una pelea, una persecución, una infiltración, una discusión decisiva o cualquier desafío que necesite resolverse mediante varias acciones relacionadas.</p>
      <p>Un Conflicto dura un máximo de tres rondas. Durante cada ronda, cada participante dispone de una acción para contribuir a superar el conflicto. Cada acción tiene su propio Riesgo, determinado por el Narrador según las circunstancias.</p>
      <p>Un personaje puede ayudar a otro durante su acción. Para hacerlo, debe tener el mismo Rasgo que está utilizando el personaje al que ayuda y poder colaborar con él dentro de la ficción. La Ayuda aporta 1d6 adicional a la tirada del personaje asistido, pero consume la acción de quien ayuda durante esa ronda. Solo una persona puede ayudar en cada tirada.</p>
      <ul>
      <li>Cada dado que muestre un 6 acerca a los personajes al final del conflicto sin consecuencias.</li>
      <li>Un resultado de 5 consigue la acción con una consecuencia narrativa o un Estado.</li>
      <li>Un resultado de 1 a 4 es un fracaso: el personaje pierde Voluntad según el Riesgo establecido. Como en cualquier otra tirada, el Narrador puede asignarle un Estado si la situación lo justifica.</li>
      </ul>
      <p>Al finalizar el Conflicto, los personajes obtienen la victoria si al menos uno de ellos conserva 1 o más puntos de Voluntad. Si ninguno conserva Voluntad, los personajes pierden el Conflicto y se revisan sus consecuencias.</p>
      <p>Ante una derrota, cada jugador cuyo personaje haya caído puede decidir si su personaje muere o sobrevive con una secuela permanente. Si elige sobrevivir, pierde permanentemente 1 dado de uno de sus Enfoques en el que todavía tenga al menos 1 dado. La secuela debe guardar relación con lo ocurrido durante el Conflicto y con la ficción de la partida.</p>
      <p>Después de resolver las consecuencias, el Narrador describe el desenlace y la partida continúa desde la nueva situación.</p></section>
      
      <section class="section" id="voluntad"><div class="kicker">11 · Soportar la presión</div><h2>Voluntad</h2>
      <p>La Voluntad representa cuánto puede soportar un personaje antes de quebrarse ante la presión. Es su capacidad para continuar actuando cuando las circunstancias se vuelven adversas. Un personaje comienza con 4 puntos de Voluntad y nunca puede superar ese máximo.</p>
      <p>Cuando obtiene un crítico, recupera 1 punto de Voluntad. Al descansar, recupera 1d4 puntos de Voluntad y elimina sus Estados. En ningún caso puede superar su máximo de 4 puntos.</p>
      <h3>Voluntad en 0: Abrumado</h3>
      <p>Cuando un personaje llega a 0 de Voluntad, queda Abrumado. Esta es una condición automática, no un Estado que pueda asignarse o quitarse manualmente. Estar Abrumado no significa perder la capacidad de actuar ni quedar fuera de la aventura.</p>
      <p>Mientras esté Abrumado, todas sus tiradas se realizan con 2d6 y se conserva el resultado menor, independientemente de cuántos dados aporte su reserva o de si tiene Ventaja o Desventaja. Si gasta una moneda de esfuerzo para repetir una tirada, vuelve a lanzar esos 2d6 y conserva el resultado menor. Si utiliza una moneda para añadir 1d6 antes de tirar, altera temporalmente esta condición. Mientras esté Abrumado, solo obtiene un crítico si ambos dados muestran 6.</p>
      <p>La condición desaparece automáticamente cuando el personaje recupera al menos 1 punto de Voluntad.</p></section>
      
      <section class="section" id="estados"><div class="kicker">12 · Condiciones temporales</div><h2>Estados</h2>
      <p>Los Estados representan condiciones físicas o mentales temporales que afectan al desempeño de un personaje. Cada Estado penaliza un único Enfoque: cuando el personaje realiza una acción utilizando ese Enfoque, resta 1d6 de su reserva.</p>
      <div class="grid2">
      <article class="card"><h3>Mermado</h3><p>Una lesión física o una condición que entorpece los movimientos y las reacciones.</p><p><b>Penaliza:</b> Instinto.</p></article>
      <article class="card"><h3>Debilitado</h3><p>Una enfermedad, intoxicación, envenenamiento u otra condición que debilita el organismo.</p><p><b>Penaliza:</b> Tenacidad.</p></article>
      <article class="card"><h3>Ansioso</h3><p>Miedo, terror o intimidación que impiden mantener la calma y actuar con serenidad.</p><p><b>Penaliza:</b> Disciplina.</p></article>
      <article class="card"><h3>Confundido</h3><p>Una alteración de la percepción o del razonamiento, provocada por desorientación, un golpe, desconcierto o incluso enamoramiento.</p><p><b>Penaliza:</b> Ingenio.</p></article>
      </div>
      <p>Los Estados no se acumulan: un personaje no puede recibir dos veces el mismo Estado ni acumular penalizaciones por repetirlo. Sin embargo, puede tener varios Estados diferentes al mismo tiempo, cada uno penalizando su propio Enfoque.</p>
      <p>El Narrador puede asignar un Estado cuando un personaje fracasa en una tirada o cuando obtiene un éxito con consecuencia, tanto dentro como fuera de un Conflicto. Su asignación no es automática y debe estar justificada por lo que ocurre en la ficción.</p>
      <p>Un Estado desaparece cuando se atiende su causa, al descansar o al superar el peligro que lo originó. Abrumado no forma parte de esta lista: es una condición automática que aparece cuando la Voluntad llega a 0 y desaparece al recuperar al menos 1 punto.</p></section>
      
      <section class="section" id="ventaja"><div class="kicker">13 · Circunstancias favorables o adversas</div><h2>Ventaja y desventaja</h2>
      <div class="grid2"><article class="card"><h3>Ventaja</h3><p>Añade 1d6 a la reserva cuando las circunstancias favorecen claramente una acción.</p></article><article class="card"><h3>Desventaja</h3><p>Resta 1d6 a la reserva cuando las circunstancias perjudican claramente una acción.</p></article></div>
      <p>La Ventaja y la Desventaja no se acumulan. Si un personaje tiene ambas al realizar una acción, se cancelan entre sí. Se aplican adicionalmente a los dados aportados por Enfoques, Rasgos, equipo y Ayuda, así como a las penalizaciones de los Estados.</p>
      <p>Un objeto pertinente aporta su propio dado y no se considera Ventaja, aunque solo se puede utilizar un objeto por tirada.</p></section>
      
      <section class="section" id="magia"><div class="kicker">14 · Magia</div><h2>Utilizar magia</h2>
      <p>La magia es una posibilidad que depende de la ambientación de cada partida. Si el grupo acuerda que existe magia en el mundo, queda habilitada la posibilidad de adquirir el Rasgo <b>Iniciado en lo arcano</b> durante la creación del personaje. Si la partida no incluye magia, este Rasgo y los conjuros no están disponibles.</p>
      <p>Para adquirir y lanzar conjuros es obligatorio tener el Rasgo Iniciado en lo arcano. El jugador elige un conjuro disponible en su ficha y describe cómo pretende utilizarlo. Cada conjuro indica sus efectos, alcance y límites, que deben respetarse durante la partida.</p>
      <h3>Magnitud y Riesgo</h3>
      <div class="grid3"><article class="card"><h3>Truco simple</h3><p>No añade dados ni éxitos. Riesgo bajo: 1 punto de Voluntad al fracasar.</p></article><article class="card"><h3>Magia moderada</h3><p>No añade dados ni éxitos. Riesgo medio: 2 puntos de Voluntad al fracasar.</p></article><article class="card"><h3>Magia extraordinaria</h3><p>No añade dados ni éxitos. Riesgo alto: 3 puntos de Voluntad al fracasar.</p></article></div>
      <p>La magnitud del conjuro determina su Riesgo mínimo. Si la situación presenta un Riesgo superior al del conjuro, se aplica el de la situación. La magnitud no añade dados ni concede éxitos adicionales: su función es establecer el Riesgo mínimo que implica realizar el conjuro.</p>
      <p>La pérdida de Voluntad ocurre únicamente si el resultado es un fracaso, entre 1 y 4, y corresponde al nivel de Riesgo más alto aplicable. El personaje puede utilizar monedas de esfuerzo para amortiguar esa pérdida, siguiendo las reglas habituales. El jugador puede describir la apariencia y manifestación de la magia, siempre dentro de los efectos y límites establecidos para el conjuro.</p>
      </section>
    </main>
  {/if}
</div>

<style lang="scss">
  :global(body) { background:#202124; color:#eee; min-width:320px; }
  :global(button), :global(input), :global(textarea), :global(select) { font:inherit; }
  .app-shell { min-height:100vh; background:#202124; color:#eee; }
  .main-tabs { display:flex; gap:2px; background:#141516; padding:0 1rem; position:sticky; top:0; z-index:5; }
  .main-tabs button { border:0; border-bottom:3px solid transparent; background:transparent; color:#aaa; padding:1rem 1.2rem; cursor:pointer; }
  .main-tabs button.active { color:#f2c879; border-bottom-color:#d5a64b; }
  .content { width:min(900px,92%); margin:0 auto; padding:2rem 0 4rem; }
  .player-personal-notes {
    display:block; width:100%; min-height:22rem; box-sizing:border-box; resize:vertical;
    padding:.85rem; border:1px solid rgba(213,166,75,.45); border-radius:.4rem;
    background:rgba(0,0,0,.22); color:#eee; font:inherit; line-height:1.5;
  }
  .player-personal-notes:focus { outline:1px solid #d5a64b; }
  .magic-content .magic-intro { margin:.3rem 0 1.2rem; line-height:1.7; }
  .notes-intro { margin:.3rem 0 1.2rem; line-height:1.7; }
  .player-notes { min-height:24rem; line-height:1.65; resize:vertical; }
  .magic-content .field-hint { display:block; color:#999; text-align:right; font-size:.75rem; margin-top:.3rem; }
  .magic-content textarea { min-height:7rem; line-height:1.55; }
  .magic-message { color:#f2c879; margin:.8rem 0 0; }
  .rules-content .rules-intro { margin:.2rem 0 1.2rem; }

  .rules-content .intro { padding:0 0 1.2rem; margin:0 0 1.5rem; border-bottom:1px solid #55595e; }
  .rules-content .intro h2 { font-size:1.45rem; margin:.45rem 0 .8rem; }
  .rules-content .intro p, .rules-content .section p { line-height:1.7; }
  .rules-content .kicker { color:#c19a54; font-size:.72rem; font-weight:750; letter-spacing:.13em; text-transform:uppercase; }
  .rules-content .section { padding:0 0 1.5rem; margin:0 0 1.6rem; border-bottom:1px solid #44474b; }
  .rules-content .section h2 { font-size:1.45rem; margin:.45rem 0 1rem; }
  .rules-content .section h3 { margin:1.2rem 0 .55rem; color:#e8c47f; }
  .rules-content .grid2, .rules-content .grid3 { display:grid; gap:.75rem; margin:1rem 0; }
  .rules-content .grid2 { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .rules-content .grid3 { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .rules-content .card { padding:1rem 1.1rem; margin:.55rem 0; background:#292b2e; border:1px solid #44474b; border-radius:8px; }
  .rules-content .card h3 { margin:0 0 .5rem; color:#f2c879; font-size:1rem; }
  .rules-content .card p { margin:.4rem 0; }
  .rules-content .callout { margin:1rem 0; padding:.9rem 1rem; border-left:3px solid #d5a64b; border-radius:0 6px 6px 0; background:#302a20; color:#e8dfcf; line-height:1.65; }
  .rules-content .callout.gold { border-left-color:#d5a64b; }
  .rules-content .formula { margin:1rem 0; padding:.9rem 1rem; border:1px solid #806638; border-radius:6px; background:#202225; color:#f2c879; text-align:center; font-weight:750; }
  .rules-content .steps { list-style:none; padding:0; counter-reset:rule-step; }
  .rules-content .steps li { display:flex; gap:.8rem; margin:.8rem 0; counter-increment:rule-step; }
  .rules-content .steps li:before { content:counter(rule-step); flex:0 0 1.7rem; height:1.7rem; display:grid; place-items:center; border-radius:50%; background:#514126; color:#f2c879; font-weight:750; }
  .rules-content .trait { margin:.75rem 0; padding:1rem 1.1rem; border:1px solid #44474b; border-radius:8px; background:#292b2e; }
  .rules-content .trait h3 { margin:0 0 .4rem; color:#f2c879; }
  .rules-content .trait p { margin:.35rem 0; }
  .rules-content .equipment { color:#e8c47f!important; font-size:.85rem; }
  .rules-content .tag { display:inline-block; padding:.15rem .4rem; border:1px solid #806638; border-radius:4px; color:#e8c47f; font-size:.65rem; letter-spacing:.06em; text-transform:uppercase; }
  .rules-content .tablewrap { overflow-x:auto; margin:1rem 0; }
  .rules-content table { width:100%; border-collapse:collapse; font-size:.9rem; }
  .rules-content th, .rules-content td { padding:.7rem .8rem; border-bottom:1px solid #44474b; text-align:left; }
  .rules-content th { color:#e8c47f; font-size:.75rem; letter-spacing:.08em; text-transform:uppercase; }
  .rules-content td { color:#ddd; }
  @media(max-width:600px) { .rules-content .grid2, .rules-content .grid3 { grid-template-columns:1fr; } .rules-content .section h2 { font-size:1.25rem; } }

  .rules-content .card { padding:1.35rem 1.5rem; }
  .rules-content h2 { margin-bottom:.65rem; }
  .rules-content p { line-height:1.65; }
  .rules-content ul { color:#c7c7c7; padding-left:1.35rem; line-height:1.7; }
  .rules-content li { margin:.35rem 0; }
  .rules-content li strong, .rules-content p strong { color:#f1d49d; }
  .rules-formula { margin:1rem 0; padding:.9rem 1rem; border:1px solid #806638; border-radius:6px; background:#202225; color:#f2c879; text-align:center; font-weight:750; }
  .rules-outcomes { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.6rem; margin:1rem 0; }
  .rules-outcomes div { display:flex; flex-direction:column; gap:.25rem; align-items:center; padding:.8rem .4rem; border:1px solid #55595e; border-radius:6px; background:#202225; text-align:center; }
  .rules-outcomes strong { color:#f2c879; font-size:1.35rem; }
  .rules-outcomes span { color:#ccc; font-size:.82rem; }
  h1 { color:#f2c879; margin:.4rem 0 .8rem; font-size:1.8rem; }
  h2 { color:#f2c879; font-size:1.2rem; margin:0 0 1rem; }
  h3 { color:#e8c47f; font-size:1rem; }
  p { line-height:1.5; color:#c7c7c7; }
  .eyebrow { color:#c19a54; letter-spacing:.13em; font-size:.72rem; font-weight:700; }
  .card { background:#292b2e; border:1px solid #44474b; border-radius:9px; padding:1.2rem; margin:1rem 0; }
  label { display:block; color:#ddd; margin:1rem 0; font-size:.9rem; }
  input, textarea, select { box-sizing:border-box; display:block; width:100%; margin-top:.4rem; padding:.7rem .75rem; border-radius:5px; border:1px solid #55595e; background:#1e2022; color:#f4f4f4; }
  textarea { resize:vertical; }
  button { background:#bd9143; border:1px solid #d2a954; color:#171717; padding:.65rem 1rem; border-radius:5px; font-weight:650; cursor:pointer; }
  button:disabled { opacity:.35; cursor:not-allowed; }
  button.secondary { background:#373a3e; color:#eee; border-color:#55595e; }
  button.remove { background:transparent; color:#d9a4a4; border:0; padding:.3rem .6rem; }
  .progress { height:5px; background:#444; border-radius:4px; margin:1rem 0 1.8rem; overflow:hidden; }
  .progress span { display:block; height:100%; background:#d3a34d; transition:width .2s; }
  .wizard-actions { display:flex; justify-content:flex-end; gap:.6rem; margin-top:1.5rem; }
  .approach-row { display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:.8rem 0; border-bottom:1px solid #414448; }
  .approach-row small { display:block; color:#aaa; margin-top:.25rem; line-height:1.45; }
  .trait-description { align-items:flex-start; }
  .trait-description > div { flex:1; }
  .trait-description small { display:block; color:#aaa; margin-top:.2rem; }
  .trait-description p { margin:.35rem 0 .5rem; font-size:.85rem; }
  .trait-line strong { display:block; color:#eee; }
  .trait-line small { display:block; color:#aaa; margin-top:.2rem; }
  .trait-line p { margin:.25rem 0 .1rem; font-size:.82rem; }
  .stepper { display:flex; align-items:center; gap:.8rem; }
  .stepper button, .will-controls button { width:2rem; height:2rem; padding:0; font-size:1.1rem; }
  .stepper b { min-width:1rem; text-align:center; }
  .total-points { margin-top:1rem; color:#e1a5a5; font-weight:650; }
  .total-points.valid { color:#9bc99b; }
  .trait-picker { display:grid; grid-template-columns:1fr auto; gap:.5rem; align-items:end; }
  .name-generator { display:grid; grid-template-columns:1fr 1fr auto; gap:.55rem; align-items:end; margin:.2rem 0 .6rem; }
  .concept-generator { grid-template-columns:1fr auto; }
  .name-generator label { margin:.5rem 0; }
  .name-dice { min-height:2.65rem; white-space:nowrap; }
  .appearance-options { display:grid; gap:.45rem; max-height:18rem; overflow-y:auto; margin:.8rem 0 1rem; padding:.7rem; border:1px solid #484b50; border-radius:6px; background:#202225; }
  .appearance-options > strong { color:#e8c47f; font-size:.88rem; }
  .appearance-options button { width:100%; text-align:left; white-space:normal; line-height:1.4; background:#303338; color:#ddd; border-color:#55595e; font-weight:450; }
  .appearance-options button.chosen { background:#514126; border-color:#d8b66f; color:#fff0c9; }
  @media(max-width:600px) { .name-generator { grid-template-columns:1fr 1fr; } .concept-generator { grid-template-columns:1fr; } .name-dice { grid-column:1 / -1; } }
  .trait-picker select { grid-column:1; }
  .trait-picker input { grid-column:1; }
  .trait-picker button { grid-column:2; grid-row:1; }
  .selected-item, .inventory-row { display:flex; align-items:center; justify-content:space-between; gap:.5rem; border-bottom:1px solid #414448; padding:.35rem 0; }
  .equipment-group { padding:.2rem 0 .8rem; border-bottom:1px solid #444; }
  .equipment-group h3 { margin-bottom:.2rem; }
  .inline-label { margin:.45rem 0; }
  .inline-label input { margin:0; }
  .inventory-row input { flex:1; }
  .summary { background:#202225; border-radius:6px; padding:1rem; }
  .summary h3 { margin-bottom:.2rem; }
  .sheet-header { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; margin-bottom:1.2rem; }
  .sheet-title-group { display:flex; align-items:center; gap:1rem; min-width:0; }
  .sheet-title { min-width:0; }
  .sheet-title h1 { overflow-wrap:anywhere; }
  .character-portrait-wrap { flex:0 1 512px; max-width:512px; }
  .character-portrait { display:block; width:512px; max-width:100%; height:auto; aspect-ratio:1; object-fit:cover; border-radius:9px; border:1px solid #806638; background:#202225; }
  .character-portrait-empty { display:grid; place-items:center; color:#806638; font-size:2.2rem; font-weight:700; }
  .portrait-actions { display:flex; align-items:center; flex-wrap:wrap; gap:.5rem; margin-top:.5rem; }
  .portrait-actions small { color:#999; font-size:.75rem; }
  .portrait-upload { margin:0; }
  .gm-player-identity { display:flex; align-items:center; gap:.8rem; min-width:0; }
  .gm-player-portrait { width:52px; height:52px; object-fit:cover; border-radius:6px; border:1px solid #806638; }
  .sheet-header-actions { display:flex; flex-wrap:wrap; gap:.5rem; }
  button.danger-button { background:#4b292d; border-color:#9b555d; color:#ffd7d7; }
  .conflict-result { padding:.8rem 1rem; border:1px solid #8b713e; border-radius:6px; background:#30291d; color:#f2d18e; font-weight:650; }
  .sheet-header h1 { font-size:2rem; }
  .sheet-grid { display:grid; grid-template-columns:1fr; gap:1rem; }
  .export-actions, .modifier-options { display:flex; flex-wrap:wrap; gap:.5rem; }
  .import-button { display:inline-flex; align-items:center; margin:0; padding:.65rem 1rem; border:1px solid #55595e; border-radius:5px; background:#373a3e; color:#eee; cursor:pointer; font-weight:650; }
  .import-button input { display:none; }
  .modifier-picker { margin:1rem 0; color:#ddd; }
  .modifier-options { margin-top:.5rem; }
  .modifier-options button.active { background:#6d542b; border-color:#d8b66f; color:#fff; }
  .pool-summary { margin:1rem 0; padding:1rem; border:1px solid #555; border-radius:6px; background:#202225; }
  .pool-summary small { display:block; color:#aaa; }
  .pool-summary strong { display:block; color:#f2c879; font-size:1.5rem; margin:.2rem 0 .7rem; }
  .pool-summary ul { margin:.5rem 0 0; padding-left:1.2rem; color:#bbb; font-size:.85rem; line-height:1.7; }
  .roll-button { width:100%; margin-top:.5rem; font-size:1rem; }
  .roll-button:disabled { opacity:.6; cursor:wait; }
  .error-message { color:#f0a0a0; margin:.7rem 0; }

  .roll-result { border:1px solid #a88443; background:linear-gradient(145deg,#29251d,#222427 65%); }
  .roll-result.failure { border-color:#a65353; background:linear-gradient(145deg,#352123,#222427 70%); }
  .roll-result.consequence { border-color:#b58a43; }
  .roll-result.success, .roll-result.critical { border-color:#548b68; background:linear-gradient(145deg,#1e3027,#222427 70%); }
  .roll-result-heading,.history-heading,.history-meta { display:flex; align-items:center; justify-content:space-between; gap:1rem; }
  .roll-result-heading h2 { margin:.2rem 0 0; font-size:1.55rem; }
  .result-kicker { color:#c5a66a; font-size:.68rem; font-weight:800; letter-spacing:.12em; }
  .result-approach { border:1px solid #555; border-radius:99px; padding:.3rem .7rem; color:#ccc; font-size:.78rem; }
  .result-description { margin:.65rem 0; color:#e2d7c4; line-height:1.55; }
  .roll-result.failure .result-description { color:#f0baba; }
  .roll-result.success .result-description,.roll-result.critical .result-description { color:#bce3c7; }
  .critical-reward { color:#bce3c7; font-weight:700; }
  .roll-history { margin-top:1rem; }
  .history-heading { align-items:flex-start; }
  .history-heading h2 { margin:0; }
  .history-heading p { margin:.25rem 0 0; }
  .clear-history { white-space:nowrap; padding:.5rem .7rem; font-size:.78rem; }
  .clear-history:disabled { opacity:.4; cursor:not-allowed; }
  .history-list { display:grid; gap:.65rem; margin-top:1rem; }
  .history-entry { border-top:1px solid #414448; padding:.7rem 0 .2rem; }
  .history-meta { flex-wrap:wrap; }
  .history-meta strong { color:#e5c47f; }
  .history-meta span,.history-meta time { color:#999; font-size:.76rem; }
  .history-dice { display:flex; align-items:center; flex-wrap:wrap; gap:.35rem; margin-top:.55rem; }
  .small-die { width:1.8rem; height:1.8rem; border-radius:5px; font-size:.95rem; }
  .history-kept { margin-left:.35rem; color:#aaa; font-size:.76rem; }
  .result-thresholds { display:flex; flex-wrap:wrap; gap:.5rem 1rem; border-top:1px solid #414448; margin-top:1rem; padding-top:.8rem; color:#aaa; font-size:.75rem; }
  .result-thresholds b { color:#e2c27d; }

  .dice-results { display:flex; flex-wrap:wrap; gap:.5rem; margin:1rem 0; }
  .die { display:grid; place-items:center; width:2.7rem; height:2.7rem; border:1px solid #777; border-radius:7px; background:#202225; color:#eee; font-size:1.3rem; font-weight:750; }
  .die.kept { border:2px solid #e0b75e; color:#f2c879; background:#514126; }
  .kept-result { color:#ccc; margin:.5rem 0; }
  .kept-result strong { color:#f2c879; font-size:1.5rem; }
  .roll-result h3 { margin:.8rem 0 .2rem; }
  .sheet-grid .card { margin:0; }
  .will-value { font-size:2.6rem; color:#f2c879; font-weight:700; }
  .will-value small { font-size:1rem; color:#aaa; }
  .will-controls { display:flex; gap:.5rem; margin:.5rem 0; }
  .muted, .sync-note { color:#999; font-size:.82rem; }
  .compact { padding:.55rem 0; }
  .compact small { display:block; max-width:26rem; color:#999; font-size:.76rem; margin-top:.2rem; line-height:1.35; }
  .score { color:#f2c879; font-weight:700; font-size:1.2rem; }
  .trait-line, .inventory-line { padding:.45rem 0; border-bottom:1px solid #414448; }
  .inventory-line small { display:block; color:#999; font-size:.72rem; }
  .full { width:100%; margin-top:.7rem; }
  .extra-info { margin:0 0 1rem; }
  .character-states { margin:0 0 1rem; }
  .state-badges { display:flex; flex-wrap:wrap; gap:.5rem; }
  .state-badge { display:inline-block; padding:.4rem .75rem; border:1px solid #9b6262; border-radius:5px; background:#492e32; color:#ffd6d6; font-weight:650; }
  .extra-info p { margin:.4rem 0; }
  .gm-content > h1 { margin-bottom:0; }

  .gm-session-section, .gm-conflict-section { margin:1.4rem 0; }
  .gm-session-section > h2, .gm-conflict-section > h2 { margin-bottom:.65rem; }
  .gm-session-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1rem; }
  .gm-session-card { margin:0; min-width:0; }
  .gm-session-card h3, .gm-conflict-card h3 { margin:0 0 .55rem; }
  .gm-session-card p { margin:.35rem 0 .8rem; }
  .gm-session-card label { margin:.7rem 0 .35rem; }
  .gm-session-card select { margin-top:.25rem; }
  .gm-conflict-card { margin:0; display:grid; gap:1.1rem; }
  .gm-control-block { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:1.2rem; align-items:center; padding-bottom:1rem; border-bottom:1px solid #414448; }
  .gm-control-block:last-of-type { padding-bottom:0; border-bottom:0; }
  .gm-control-copy { min-width:0; }
  .gm-control-copy h3 { margin:0 0 .35rem; }
  .gm-control-copy p { margin:0; color:#b8bbc0; line-height:1.5; }
  .gm-conflict-top { display:grid; grid-template-columns:minmax(0,1fr) minmax(240px,1fr); gap:1.5rem; align-items:center; }
    .gm-conflict-card > p { margin:.8rem 0 .25rem; }
  .gm-conflict-status { margin-bottom:0 !important; }
  .gm-conflict-actions { display:flex; align-items:center; gap:.85rem; flex-wrap:wrap; margin-top:1rem; }
  .conflict-toggle-button { border:1px solid #b58d4c; border-radius:6px; background:#b58d4c; color:#171717; padding:.65rem 1rem; font-weight:750; cursor:pointer; transition:background .2s ease,border-color .2s ease; }
  .conflict-toggle-button.conflict-running { background:#a52b32; border-color:#e0525b; color:#fff; }
  .conflict-roll-progress { color:#f2c879; font-weight:700; margin-left:.3rem; }
  .gm-characters-section { margin-top:1.4rem; }
  .gm-sheet-picker { display:flex; flex-wrap:wrap; gap:.55rem; margin:1rem 0 1.3rem; }
  .gm-sheet-picker button { display:grid; gap:.2rem; min-width:150px; text-align:left; padding:.7rem .9rem; border:1px solid #484b50; border-radius:7px; background:#222427; color:#eee; cursor:pointer; }
  .gm-sheet-picker button.active { border-color:#d8b66f; background:#3b3223; }
  .gm-sheet-picker button small { color:#aaa; }
  .gm-character-list { display:grid; gap:.55rem; width:min(100%, 440px); margin-left:auto; }
  .gm-character-list .gm-player { min-width:0; border:1px solid #484b50; border-radius:7px; background:#222427; overflow:hidden; }
  .gm-character-list .gm-player[open] { border-color:#8d7040; }
  .gm-character-list .gm-player-head { display:flex; align-items:center; justify-content:space-between; gap:.8rem; min-height:3.4rem; padding:.65rem .85rem; cursor:pointer; list-style:none; }
  .gm-character-list .gm-player-head::-webkit-details-marker { display:none; }
  .gm-character-list .gm-player-head::after { content:'＋'; flex:none; color:#d8b66f; font-size:1.1rem; }
  .gm-character-list .gm-player[open] > .gm-player-head::after { content:'−'; }
  .gm-character-list .gm-player > :not(summary) { margin-left:.85rem; margin-right:.85rem; }
  .gm-character-list .gm-player > .gm-character-information { margin-top:0; }
  .gm-character-list .gm-player > .gm-player-footer { margin-bottom:.85rem; }
  .gm-character-information { padding:.8rem 0; border-top:1px solid #414448; border-bottom:1px solid #414448; }
  .gm-character-information h4 { margin:.1rem 0 .45rem; }
  .gm-character-information .gm-stats { padding:0; }
  .gm-character-columns { display:grid; grid-template-columns:1fr 1.35fr 1fr; gap:.8rem; margin-top:.9rem; }
  .gm-character-list .gm-character-columns { grid-template-columns:1fr; }
  .gm-character-column { min-width:0; padding:.8rem; border:1px solid #414448; border-radius:7px; background:#222427; }
  .gm-character-column h4 { margin:.05rem 0 .7rem; }
  .gm-resource-control { display:flex; align-items:center; justify-content:space-between; gap:.5rem; margin:.65rem 0; color:#ccc; font-size:.85rem; }
  .gm-resource-control > span { display:grid; gap:.15rem; }
  .gm-resource-edit { align-items:center; }
  .gm-resource-edit label { flex:1; margin:0; color:#ccc; font-size:.85rem; }
  .gm-resource-edit input { width:4.5rem; margin:0; padding:.35rem .45rem; text-align:center; }
  .gm-resource-send { display:block; margin:.45rem 0 0 auto; padding:.3rem .55rem; min-width:2rem; font-size:.85rem; line-height:1; border-color:#668e70; background:#24452e; color:#d9ffe2; }
  .gm-resource-control > span b { color:#f1d49d; }
  .gm-resources-column > small { display:block; line-height:1.45; margin-top:.7rem; }
  .gm-character-column .state-grid { grid-template-columns:1fr; }
  .gm-modifiers-column .roll-modifier-toggle { width:100%; box-sizing:border-box; margin:.4rem 0; }
  .gm-modifiers-column > small { display:block; line-height:1.4; margin-top:.6rem; }
  .gm-player-footer { display:flex; justify-content:space-between; align-items:center; gap:1rem; margin-top:1rem; padding-top:.8rem; border-top:1px solid #414448; }
  .gm-player-footer .conflict-character-toggle { margin:0; }
  .gm-conflict-participants { margin:.9rem 0; padding:.8rem; border:1px solid #414448; border-radius:7px; }
  .gm-conflict-participants h3 { margin:0 0 .55rem; font-size:.95rem; }
  .gm-conflict-participant-list { display:grid; gap:.25rem; }
  .gm-conflict-participant { display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:.45rem .15rem; cursor:pointer; }
  .gm-conflict-participant input { width:1.1rem; height:1.1rem; margin:0; accent-color:#c19a54; }
  .gm-player-footer .danger-button { margin-left:auto; }

  .important-protagonists-section, .important-others-section { margin:1.2rem 0 1.5rem; }
  .important-protagonists-section > h2, .important-others-section > h2 { margin:0 0 .8rem; color:#f2d9a4; }
  .important-protagonists-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.8rem; }
  .important-protagonist-card { display:flex; align-items:flex-start; gap:.8rem; min-width:0; padding:.85rem; border:1px solid #484b50; border-radius:9px; background:linear-gradient(145deg,#292b2e,#202225); }
  .important-protagonist-card img { flex:0 0 88px; width:88px; height:88px; object-fit:cover; border:1px solid #806638; border-radius:7px; }
  .important-protagonist-copy { min-width:0; }
  .important-protagonist-copy h3 { margin:0 0 .4rem; color:#f2d9a4; overflow-wrap:anywhere; }
  .important-protagonist-copy p { margin:.25rem 0; color:#ddd; line-height:1.5; }
  .important-protagonist-copy .important-protagonist-appearance { color:#aaa; font-size:.85rem; }
  @media(max-width:600px) { .important-protagonists-grid { grid-template-columns:1fr; } }
  .gm-npc-list { display:grid; gap:.7rem; }
  .gm-npc-card { padding:1rem; border:1px solid #484b50; border-radius:9px; background:linear-gradient(145deg,#292b2e,#202225); box-shadow:0 3px 10px #0003; }
  .gm-npc-heading { display:flex; align-items:center; justify-content:space-between; gap:1rem; }
  .gm-npc-title small { color:#c19a54; letter-spacing:.08em; text-transform:uppercase; font-size:.7rem; font-weight:700; }
  .gm-npc-actions { display:flex; align-items:center; gap:.4rem; flex-wrap:wrap; }
  .gm-npc-field { min-width:0; }
  .gm-npc-field-heading { display:flex; align-items:center; justify-content:space-between; gap:.6rem; margin-bottom:.35rem; }
  .gm-npc-field-heading label { margin:0; color:#d8b66f; font-weight:700; }
  .gm-npc-field input, .gm-npc-field textarea { width:100%; box-sizing:border-box; margin:0; background:#1d1f21; color:#eee; border:1px solid #55595e; border-radius:6px; padding:.65rem .75rem; line-height:1.5; }
  .gm-npc-field textarea { resize:vertical; min-height:5rem; }
  .gm-npc-field-reroll { flex:none; padding:.4rem .6rem; font-size:.78rem; white-space:nowrap; }
  .gm-npc-share { min-height:2.6rem; white-space:nowrap; border-color:#668e70; color:#d8f0dc; }
  .gm-npc-share.shared { background:#24452e; border-color:#70b982; color:#d9ffe2; }
  .gm-npc-heading small { color:#c19a54; letter-spacing:.08em; text-transform:uppercase; font-size:.7rem; font-weight:700; }
  .gm-npc-heading h3 { margin:.2rem 0 .5rem; font-size:1.25rem; color:#f2d9a4; }
  .gm-npc-details { display:grid; grid-template-columns:1fr 1fr; gap:.75rem; margin-top:.7rem; }
  .gm-npc-details section { min-width:0; padding:.75rem; border:1px solid #414448; border-radius:7px; background:#1d1f21; }
  .gm-npc-details h4 { margin:0 0 .35rem; color:#d8b66f; font-size:.82rem; letter-spacing:.04em; text-transform:uppercase; }
  .gm-npc-details p { margin:0; line-height:1.55; color:#ddd; }
  .gm-npc-details .gm-npc-field { padding:.75rem; }
  @media(max-width:600px) { .gm-npc-heading { align-items:flex-start; flex-direction:column; } .gm-npc-actions { width:100%; } }
  @media(max-width:600px) { .gm-npc-details { grid-template-columns:1fr; } }
  .gm-npc-card p { margin:.45rem 0 0; line-height:1.6; }
  .gm-npc-card p strong { color:#e8c47f; }
  .gm-npc-reroll { width:2.6rem; height:2.6rem; padding:0; font-size:1.2rem; }
  .gm-npc-token-button { width:100%; margin-top:.7rem; border:1px solid #c19a54; color:#e8c47f; background:#302a20; }
  .gm-npc-token-button:disabled { opacity:.55; cursor:wait; }
  .gm-npc-notes h3 { margin:0 0 .6rem; }
  .gm-npc-notes textarea { width:100%; min-height:5.5rem; resize:vertical; box-sizing:border-box; }
  .gm-notes-actions { display:flex; justify-content:flex-end; margin-top:.65rem; }
  .gm-notes-actions button:disabled { opacity:.45; cursor:not-allowed; }
  .gm-saved-notes { display:grid; gap:.7rem; margin-top:1.2rem; }
  .gm-saved-notes h2 { display:flex; align-items:center; gap:.55rem; margin:0 0 .2rem; font-size:1.1rem; }
  .gm-saved-notes h2 span { display:inline-flex; align-items:center; justify-content:center; min-width:1.5rem; height:1.5rem; padding:0 .25rem; border-radius:99px; background:#35302a; color:#e8c47f; font-size:.78rem; }
  .gm-saved-note { padding:.9rem 1rem; }
  .gm-saved-note header { display:flex; justify-content:space-between; align-items:center; gap:1rem; padding-bottom:.55rem; border-bottom:1px solid #414448; }
  .gm-saved-note time { color:#d8b66f; font-size:.82rem; }
  .gm-saved-note p { margin:.7rem 0 0; white-space:pre-wrap; overflow-wrap:anywhere; line-height:1.55; }
  .gm-note-delete { padding:.3rem .6rem; font-size:.78rem; }
  .character-tabs { display:flex; flex-wrap:wrap; gap:.4rem; margin:.8rem 0 1rem; border-bottom:1px solid #444; padding-bottom:.6rem; }
  .character-tabs button { background:#292929; color:#ddd; border:1px solid #555; border-radius:6px; padding:.55rem .8rem; cursor:pointer; }
  .character-tabs button.active { background:#6d542b; border-color:#d8b66f; color:#fff; }
  .gm-player { border-top:1px solid #444; padding:1rem 0; }
  .gm-player-head { display:flex; justify-content:space-between; align-items:center; gap:1rem; }
  .gm-player-actions { display:flex; align-items:center; flex-wrap:wrap; gap:.6rem; }
  .conflict-character-toggle { display:inline-flex; align-items:center; gap:.45rem; margin:0; padding:.5rem .7rem; border:1px solid #9b555d; border-radius:6px; background:#302124; color:#ffdede; cursor:pointer; }
  .conflict-character-toggle input { width:auto; margin:0; accent-color:#d64b55; }
  .roll-modifier-toggle { display:inline-flex; align-items:center; gap:.4rem; margin:0; padding:.5rem .65rem; border:1px solid #777; border-radius:6px; background:#292929; color:#eee; cursor:pointer; }
  .roll-modifier-toggle input { width:auto; margin:0; }
  .advantage-toggle { border-color:#668e70; background:#202b23; color:#d8f0dc; }
  .advantage-toggle input { accent-color:#6cbb7b; }
  .disadvantage-toggle { border-color:#9b555d; background:#302124; color:#ffdede; }
  .disadvantage-toggle input { accent-color:#d64b55; }
  .gm-player-head h3 { margin:.1rem 0; }
  .gm-player-head small { color:#999; }
  .gm-stats { display:grid; gap:.4rem; padding:.6rem 0; color:#ccc; font-size:.85rem; }
  .gm-stats b { color:#f1d49d; }
  .gm-player h4 { color:#d8b66f; margin:1.1rem 0 .4rem; }
  .approach-buttons { display:flex; flex-wrap:wrap; gap:.35rem; margin:.5rem 0; }
  .approach-buttons button { font-size:.75rem; padding:.45rem .6rem; }
  .state-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.4rem; }
  .check-row { display:flex; align-items:flex-start; gap:.6rem; margin:.4rem 0; padding:.5rem; background:#222427; border-radius:5px; }
  .check-row input { width:auto; margin:.2rem 0 0; }
  .check-row small { display:block; color:#999; margin-top:.2rem; }
  .danger-levels { display:flex; flex-wrap:wrap; gap:.5rem; }
  .participant-list { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.4rem; margin:.7rem 0; }
  .participant-list .check-row { margin:0; }
  .danger-levels button.active { background:#6d542b; border-color:#d8b66f; color:#fff; }
  .control-subcard { margin:1rem 0 0; padding:1rem; background:#222427; }
  .control-subcard h3 { margin:0 0 .5rem; }
  .control-subcard h4 { margin:.8rem 0 .4rem; color:#d8b66f; }
  .gm-adjust-row { display:flex; align-items:center; justify-content:space-between; gap:1rem; }
  .gm-adjust-row .stepper { gap:.45rem; }
  .gm-adjust-row .stepper button { width:1.75rem; height:1.75rem; font-size:1rem; }
  .effort-adjust-row { justify-content:flex-start; }
  @media(max-width:600px) {
    .sheet-grid, .state-grid { grid-template-columns:1fr; }
    .sheet-header { display:block; } .sheet-title-group { align-items:flex-start; } .character-portrait-wrap { flex-basis:min(512px, 100%); width:100%; } .character-portrait { width:100%; max-width:512px; height:auto; aspect-ratio:1; }
    .sheet-header-actions { margin-top:.7rem; }
    .sheet-header button { margin-top:0; }
    .trait-picker { grid-template-columns:1fr; }
    .trait-picker button { grid-column:1; grid-row:auto; }
  }
  .system-roll-toast { position: fixed; z-index: 10000; top: 1.2rem; left: 50%; transform: translateX(-50%); padding: .9rem 1.6rem; border: 2px solid currentColor; border-radius: 8px; font-size: clamp(1.1rem, 3vw, 1.65rem); font-weight: 900; letter-spacing: .04em; text-align: center; box-shadow: 0 8px 28px #0009; animation: roll-toast-in .2s ease-out; pointer-events: none; }
  .system-roll-toast.success { color: #fff; background: #218b45; border-color: #55c878; }
  .system-roll-toast.consequence { color: #171717; background: #f2c533; border-color: #d5a900; }
  .system-roll-toast.failure { color: #171717; background: #d93636; border-color: #ff6666; }
  @keyframes roll-toast-in { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }


  .session-log-list { display:grid; gap:.6rem; }
  .session-log-entry { padding:.8rem 1rem; border:1px solid #555; border-left:4px solid #888; border-radius:8px; background:#222427; }
  .session-log-heading { display:flex; justify-content:space-between; align-items:center; gap:.8rem; }
  .session-log-heading strong { color:#eee; }
  .session-log-heading time,.session-log-player { color:#aaa; font-size:.78rem; }
  .session-log-entry p { margin:.45rem 0; color:#ddd; line-height:1.45; }
  .session-log-result { display:inline-block; margin-top:.2rem; padding:.2rem .5rem; border-radius:4px; font-size:.78rem; font-weight:700; background:#34383d; color:#eee; }
  .session-log-actions { display:flex; align-items:center; gap:12px; margin:14px 0 18px; }
  .session-log-entry.log-roll { border-left-color:#6b9bd2; }
  .session-log-entry.log-effort-spent { border-left-color:#c49a45; }
  .session-log-entry.log-will-lost { border-left-color:#d65353; background:#302124; }
  .session-log-entry.log-will-recovered,.session-log-entry.log-will-gained { border-left-color:#5ab879; background:#202c24; }
.session-log-entry.log-gm-state,.session-log-entry.log-gm-conflict { border-left-color:#b58d4c; background:#302a20; }
  .session-log-entry.log-gm-modifier { border-left-color:#7c72c9; background:#29263a; }
  .session-log-entry.log-gm-resource { border-left-color:#4caaa3; background:#202f30; }
  .session-log-entry.log-roll .session-log-result { background:#24486c; }
  .session-log-entry.log-will-lost .session-log-result { background:#762b32; }
  .session-log-entry.log-will-recovered .session-log-result,.session-log-entry.log-will-gained .session-log-result { background:#245b36; }
  .saved-character-list { display:grid; gap:.8rem; margin-top:1rem; }
  .saved-character-card { display:flex; align-items:center; gap:1rem; padding:1rem; border:1px solid #4b4b4b; border-radius:9px; background:#222427; }
  .saved-character-card > img,.saved-character-placeholder { flex:0 0 64px; width:64px; height:64px; object-fit:cover; border-radius:7px; background:#34383d; }
  .saved-character-placeholder { display:grid; place-items:center; color:#aaa; font-size:1.8rem; }
  .saved-character-info { flex:1; min-width:0; }
  .saved-character-info h2 { margin:0 0 .25rem; }
  .saved-character-info p { margin:.2rem 0; color:#ccc; }
  .saved-character-info small { color:#999; }
  .saved-character-actions { display:flex; flex-wrap:wrap; gap:.5rem; }
  @media(max-width:600px) { .saved-character-card { align-items:flex-start; flex-wrap:wrap; } .saved-character-actions { width:100%; } }
</style>
