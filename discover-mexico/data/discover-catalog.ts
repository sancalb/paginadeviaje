import type { Localized } from "./content";

export const regions = {
  mexico: {
    name: { en: "Mexico", es: "México" },
    photo: "mexico-city",
    photoAlt: { en: "Palacio de Bellas Artes in Mexico City", es: "Palacio de Bellas Artes en Ciudad de México" },
    summary: { en: "Ancient cities, vivid coastlines and tables worth traveling for.", es: "Ciudades antiguas, costas vibrantes y sabores que merecen el viaje." },
    guide: { en: "Choose between the Caribbean and Pacific coasts, or start inland with Mexico City, Oaxaca or Jalisco. If your plans span both coasts, we can help you work out where a flight saves time.", es: "Elige entre el Caribe y el Pacífico, o empieza tierra adentro en Ciudad de México, Oaxaca o Jalisco. Si quieres visitar ambas costas, te ayudamos a decidir cuándo conviene volar." },
    seo: { en: "Mexico travel packages and tailor-made vacations", es: "Paquetes y viajes personalizados a México" },
  },
  "south-america": {
    name: { en: "South America", es: "Sudamérica" },
    photo: "latin-america/patagonia",
    photoAlt: { en: "Cuernos del Paine above a lake in Chilean Patagonia", es: "Los Cuernos del Paine sobre un lago en la Patagonia chilena" },
    summary: { en: "Andean trails, Atlantic cities and the wide-open landscapes of Patagonia.", es: "Senderos andinos, ciudades atlánticas y los grandes paisajes de la Patagonia." },
    guide: { en: "Build around one area first. Lima and Cusco make sense together, while combining Buenos Aires, Patagonia and Santiago calls for more time. Tell us if you prefer fewer stops, privately guided days or a multi-country journey.", es: "Empieza por una zona. Lima y Cusco funcionan bien juntos, mientras que combinar Buenos Aires, Patagonia y Santiago requiere más tiempo. Cuéntanos si prefieres menos paradas, guías privados o un circuito por varios países." },
    seo: { en: "South America vacation packages and private tours", es: "Paquetes vacacionales y viajes privados por Sudamérica" },
  },
  "central-america": {
    name: { en: "Central America", es: "Centroamérica" },
    photo: "latin-america/costa-rica",
    photoAlt: { en: "Arenal Volcano in Costa Rica", es: "Volcán Arenal en Costa Rica" },
    summary: { en: "Cloud forests, living Maya heritage and two ocean coasts.", es: "Bosques nubosos, herencia maya viva y dos costas oceánicas." },
    guide: { en: "Pair an inland stop with the coast, or plan around a specific interest such as wildlife or archaeology. Road transfers and any border crossings should be planned before choosing the number of stops.", es: "Combina una parada en el interior con la costa, o planea el viaje en torno a la fauna o la arqueología. Conviene revisar los trayectos por carretera y los cruces fronterizos antes de decidir cuántas paradas incluir." },
    seo: { en: "Central America travel and customized vacation packages", es: "Viajes y paquetes personalizados por Centroamérica" },
  },
  caribbean: {
    name: { en: "Caribbean", es: "Caribe" },
    photo: "latin-america/punta-cana",
    photoAlt: { en: "Palm-lined beach in Punta Cana", es: "Playa con palmeras en Punta Cana" },
    summary: { en: "Turquoise shores, historic ports and islands with personalities of their own.", es: "Costas turquesas, puertos históricos e islas con personalidad propia." },
    guide: { en: "Start with what you want from your stay: a resort, easy beach access, snorkeling or a walkable town. Each island offers a different balance. We can check room arrangements, transfers and what a resort plan includes for your dates.", es: "Empieza por lo que quieres de tu estancia: un resort, acceso fácil a la playa, snorkel o una ciudad que puedas recorrer a pie. Cada isla ofrece algo distinto. Revisamos habitaciones, traslados y lo que incluye cada plan para tus fechas." },
    seo: { en: "Caribbean all-inclusive vacations and island trips", es: "Vacaciones todo incluido y viajes a las islas del Caribe" },
  },
} satisfies Record<string, { name: Localized; photo: string; photoAlt: Localized; summary: Localized; guide: Localized; seo: Localized }>;

export type RegionId = keyof typeof regions;
export const regionIds = Object.keys(regions) as RegionId[];

export const experiences = {
  "all-inclusive": { name: { en: "All-Inclusive Vacations", es: "Vacaciones todo incluido" }, summary: { en: "Compare beach resorts, meal plans and room arrangements before you book.", es: "Compara resorts de playa, planes de alimentos y tipos de habitaciones antes de reservar." }, cover: "punta-cana" },
  "private-tours": { name: { en: "Private & Customized Tours", es: "Tours privados y a medida" }, summary: { en: "Shape the pace, guiding and transfers around the way you want to travel.", es: "Ajusta el ritmo, los recorridos guiados y los traslados a tu forma de viajar." }, cover: "cartagena" },
  culture: { name: { en: "Cultural Experiences", es: "Experiencias culturales" }, summary: { en: "Make time for markets, architecture, museums and the stories behind them.", es: "Dedica tiempo a los mercados, la arquitectura, los museos y sus historias." }, cover: "mexico-city" },
  "beach-resorts": { name: { en: "Beach & Resort Vacations", es: "Playa y resorts" }, summary: { en: "Find a coastline that suits you, from quiet coves to lively waterfronts.", es: "Encuentra una costa a tu gusto, de bahías tranquilas a malecones animados." }, cover: "aruba" },
  family: { name: { en: "Family Vacations", es: "Viajes en familia" }, summary: { en: "Plan for different ages, room needs and enough time to slow down.", es: "Planea para distintas edades, necesidades de habitación y tiempo para descansar." }, cover: "costa-rica" },
  luxury: { name: { en: "Luxury Travel", es: "Viajes de lujo" }, summary: { en: "Tell us which details matter most, from where you stay to how you get around.", es: "Cuéntanos qué detalles importan más, desde el hospedaje hasta los traslados." }, cover: "los-cabos" },
  adventure: { name: { en: "Adventure & Nature", es: "Naturaleza y aventura" }, summary: { en: "Match trails, wildlife and time outdoors to your comfort level.", es: "Elige senderos, encuentros con fauna y actividades al aire libre a tu ritmo." }, cover: "patagonia" },
  romantic: { name: { en: "Romantic Getaways", es: "Escapadas románticas" }, summary: { en: "Leave room for sunset walks, unhurried meals and time together.", es: "Deja espacio para paseos al atardecer, comidas sin prisa y tiempo en pareja." }, cover: "saint-lucia" },
  "multi-country": { name: { en: "Multi-Country Journeys", es: "Circuitos por varios países" }, summary: { en: "Connect places across borders with workable travel days and room to explore.", es: "Combina países con trayectos realistas y tiempo para explorar." }, cover: "machu-picchu" },
  groups: { name: { en: "Group Travel", es: "Viajes en grupo" }, summary: { en: "Plan rooms, transfers and a shared itinerary for your group.", es: "Planea habitaciones, traslados y un itinerario compartido para tu grupo." }, cover: "buenos-aires" },
} satisfies Record<string, { name: Localized; summary: Localized; cover: string }>;

export type ExperienceId = keyof typeof experiences;
export const experienceIds = Object.keys(experiences) as ExperienceId[];

export function catalogRegion(value: unknown): RegionId | undefined {
  return typeof value === "string" && Object.hasOwn(regions, value) ? value as RegionId : undefined;
}

export function catalogExperience(value: unknown): ExperienceId | undefined {
  return typeof value === "string" && Object.hasOwn(experiences, value) ? value as ExperienceId : undefined;
}
