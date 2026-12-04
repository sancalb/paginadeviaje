import { destinations, type Localized } from "./content";
import type { ExperienceId, RegionId } from "./discover-catalog";

type Pair = [en: string, es: string];
export type Place = {
  id: string;
  name: Localized;
  summary: Localized;
  region: RegionId;
  photo: string;
  styles: ExperienceId[];
  parents: string[];
};
type Entry = [id: string, name: Pair, summary: Pair, styles: ExperienceId[], photo?: string, parents?: string[]];
const localized = ([en, es]: Pair): Localized => ({ en, es });
const inRegion = (region: RegionId, entries: Entry[]): Place[] => entries.map(
  ([id, name, summary, styles, photo = `latin-america/${id}`, parents = []]) => ({
    id, name: localized(name), summary: localized(summary), styles, region, photo, parents,
  }),
);

const mexicoStyles: Record<string, ExperienceId[]> = {
  cancun: ["all-inclusive", "beach-resorts", "family", "groups"],
  "riviera-maya": ["beach-resorts", "all-inclusive", "romantic", "adventure"],
  "mexico-city": ["culture", "private-tours", "groups"],
  "los-cabos": ["luxury", "beach-resorts", "romantic"],
  "puerto-vallarta": ["beach-resorts", "family", "romantic"],
  guadalajara: ["culture", "private-tours", "groups"],
  tequila: ["culture", "private-tours"],
  oaxaca: ["culture", "private-tours", "adventure"],
};

const mexico: Place[] = [
  ...destinations.map((d): Place => ({
    id: d.slug, name: d.name, summary: d.tagline, photo: d.slug,
    styles: mexicoStyles[d.slug] ?? [], region: "mexico", parents: [],
  })),
  ...inRegion("mexico", [
    ["cancun-riviera-maya", ["Cancun & Riviera Maya", "Cancún y Riviera Maya"],
      ["Stay on the coast and add cenotes, Maya sites or a day on Isla Mujeres. Where you stay will shape your transfer times and the outings you can comfortably fit in.", "Hospédate en la costa y agrega cenotes, sitios mayas o un día en Isla Mujeres. La zona de hospedaje define tanto los traslados como las excursiones que caben en tu itinerario."],
      ["all-inclusive", "beach-resorts", "family"], "cancun"],
    ["tulum", ["Tulum", "Tulum"],
      ["Build your stay around the coastal ruins, cenotes or time at the beach. Tell us if you prefer staying close to the shore or near the restaurants in town.", "Planea tu estancia alrededor de las ruinas costeras, los cenotes o la playa. Cuéntanos si prefieres hospedarte junto al mar o cerca de los restaurantes del pueblo."],
      ["beach-resorts", "romantic", "adventure"], "riviera-maya", ["cancun-riviera-maya"]],
    ["chiapas", ["Chiapas", "Chiapas"],
      ["Combine the highland streets of San Cristóbal de las Casas with the Maya site of Palenque. Leave room for the long road journeys between the highlands and the lowlands.", "Combina las calles serranas de San Cristóbal de las Casas con el sitio maya de Palenque. Deja tiempo para los traslados largos entre la sierra y las tierras bajas."],
      ["adventure", "culture", "private-tours"]],
    ["yucatan", ["Yucatán", "Yucatán"],
      ["Base yourself in Mérida for markets and regional cooking, then make time for Chichén Itzá, cenotes or a night in Valladolid.", "Usa Mérida como base para conocer mercados y cocina yucateca, y dedica tiempo a Chichén Itzá, los cenotes o una noche en Valladolid."],
      ["culture", "adventure", "family"]],
  ]),
];

const southAmerica = inRegion("south-america", [
  ["colombia", ["Colombia", "Colombia"], ["Pair Cartagena’s Caribbean coast with Bogotá’s museums, Medellín’s hillside neighborhoods or a stay in the coffee region.", "Combina la costa caribeña de Cartagena con los museos de Bogotá, los barrios de ladera de Medellín o una estancia en el Eje Cafetero."], ["culture", "private-tours", "multi-country"], "latin-america/cartagena"],
  ["cartagena", ["Cartagena", "Cartagena"], ["Explore the walled city and Getsemaní on foot. If you want to add an island day, plan it around boat transfers and leave time for evenings in town.", "Recorre a pie la ciudad amurallada y Getsemaní. Si quieres añadir un día de islas, toma en cuenta los traslados en lancha y reserva las tardes para la ciudad."], ["culture", "romantic", "private-tours"], undefined, ["colombia"]],
  ["medellin", ["Medellín", "Medellín"], ["Explore the city’s public spaces and hillside neighborhoods, or take a longer day to visit Guatapé and its lakeside setting.", "Conoce los espacios públicos y barrios de ladera de la ciudad, o dedica un día a Guatapé y su paisaje junto al embalse."], ["culture", "private-tours"], undefined, ["colombia"]],
  ["bogota", ["Bogotá", "Bogotá"], ["Spend time in La Candelaria and the city’s museums. A slower first day gives you time to adjust to the elevation.", "Dedica tiempo a La Candelaria y los museos de la ciudad. Un primer día tranquilo te da tiempo para adaptarte a la altura."], ["culture", "private-tours"], undefined, ["colombia"]],
  ["brazil", ["Brazil", "Brasil"], ["Start in Rio for beaches and city viewpoints. With more time, consider Iguaçu Falls or Salvador and plan transport around the distances involved.", "Empieza en Río para conocer playas y miradores. Con más tiempo, considera las cataratas de Iguazú o Salvador y planea los traslados según las distancias."], ["beach-resorts", "culture", "multi-country"], "latin-america/rio-de-janeiro"],
  ["rio-de-janeiro", ["Rio de Janeiro", "Río de Janeiro"], ["Balance Copacabana and Ipanema with Sugarloaf and a day in the city’s neighborhoods. Leave flexibility for the clearest day at the viewpoints.", "Combina Copacabana e Ipanema con el Pan de Azúcar y un día de barrios. Deja flexibilidad para visitar los miradores en el día más despejado."], ["beach-resorts", "culture", "romantic"], undefined, ["brazil"]],
  ["argentina", ["Argentina", "Argentina"], ["Combine Buenos Aires with Mendoza’s wine country or the trails and glaciers of Patagonia. The right pairing depends on the time of year and the days you can spare.", "Combina Buenos Aires con el vino de Mendoza o los senderos y glaciares de la Patagonia. La mejor combinación depende de la época y del tiempo disponible."], ["culture", "adventure", "multi-country"], "latin-america/buenos-aires"],
  ["buenos-aires", ["Buenos Aires", "Buenos Aires"], ["Make time for San Telmo, Recoleta and meals that go late. The city also works as a starting point for a trip to Mendoza or Patagonia.", "Dedica tiempo a San Telmo, Recoleta y las cenas que se alargan. La ciudad también es un buen punto de partida hacia Mendoza o la Patagonia."], ["culture", "romantic", "groups"], undefined, ["argentina"]],
  ["patagonia", ["Patagonia", "Patagonia"], ["Decide between Argentina’s glacier country, Chile’s Torres del Paine or a trip that connects both. Weather, trail difficulty and border transfers should shape the itinerary.", "Elige entre los glaciares de Argentina, Torres del Paine en Chile o un itinerario por ambos lados. Considera el clima, la dificultad de los senderos y los cruces de frontera."], ["adventure", "multi-country", "private-tours"], undefined, ["argentina", "chile"]],
  ["peru", ["Peru", "Perú"], ["Follow Lima’s food scene with Cusco, the Sacred Valley and Machu Picchu. Set aside time to adjust to the altitude before planning strenuous days.", "Después de probar la cocina de Lima, sigue hacia Cusco, el Valle Sagrado y Machu Picchu. Date tiempo para adaptarte a la altura antes de los días más activos."], ["culture", "adventure", "private-tours"], "latin-america/machu-picchu"],
  ["machu-picchu", ["Machu Picchu", "Machu Picchu"], ["Plan your visit around the entry circuit, train or trekking route, and nights in Cusco or the Sacred Valley. We can help check which options are available for your dates.", "Planea la visita según el circuito de entrada, la ruta en tren o a pie y las noches en Cusco o el Valle Sagrado. Te ayudamos a revisar las opciones para tus fechas."], ["adventure", "culture", "multi-country"], undefined, ["peru"]],
  ["lima", ["Lima", "Lima"], ["Spend a day between the historic center and the coast. Barranco and Miraflores make good bases for exploring the city’s food and arts scenes.", "Dedica un día al centro histórico y la costa. Barranco y Miraflores son buenas bases para conocer la cocina y el arte de la ciudad."], ["culture", "private-tours"], undefined, ["peru"]],
  ["chile", ["Chile", "Chile"], ["Start in Santiago and choose a direction. The Atacama Desert and Chilean Patagonia sit far apart, so combining both calls for more time and flights.", "Empieza en Santiago y elige un rumbo. El desierto de Atacama y la Patagonia chilena están muy separados, así que combinarlos requiere más tiempo y vuelos."], ["adventure", "multi-country", "luxury"], "latin-america/patagonia"],
  ["santiago", ["Santiago", "Santiago"], ["Balance Santiago’s neighborhoods and museums with a day in Valparaíso or a nearby wine valley. The city can also anchor a longer Chile itinerary.", "Combina los barrios y museos de Santiago con un día en Valparaíso o en un valle vinícola cercano. La ciudad también sirve de base para un viaje más largo por Chile."], ["culture", "luxury", "private-tours"], undefined, ["chile"]],
  ["ecuador", ["Ecuador", "Ecuador"], ["Begin in Quito’s historic center, then choose between the mainland Andes and the Galápagos. Keep a buffer around the island flights when combining both.", "Comienza en el centro histórico de Quito y elige entre los Andes continentales y Galápagos. Deja margen alrededor de los vuelos a las islas si combinas ambos."], ["adventure", "culture", "multi-country"]],
  ["galapagos", ["Galápagos", "Galápagos"], ["Choose between a land-based stay and an itinerary that travels by boat. Wildlife interests, crossing times and the group’s comfort on the water will help narrow the options.", "Elige entre hospedarte en tierra y recorrer las islas en barco. La fauna que quieres ver, los tiempos de navegación y la comodidad del grupo ayudan a definir el plan."], ["adventure", "family", "luxury"], undefined, ["ecuador"]],
  ["bolivia", ["Bolivia", "Bolivia"], ["Combine La Paz with the salt flats of Uyuni or spend time in Sucre. Plan gentler first days at altitude and discuss how weather can change conditions on the flats.", "Combina La Paz con el salar de Uyuni o dedica tiempo a Sucre. Empieza con días tranquilos por la altura y considera cómo cambia el salar con el clima."], ["adventure", "culture", "multi-country"]],
  ["uruguay", ["Uruguay", "Uruguay"], ["Start in Montevideo and decide between the old streets of Colonia, time in the countryside or days by the Atlantic near Punta del Este.", "Empieza en Montevideo y elige entre las calles de Colonia, una estancia en el campo o días frente al Atlántico cerca de Punta del Este."], ["culture", "romantic", "multi-country"]],
  ["paraguay", ["Paraguay", "Paraguay"], ["Use Asunción as a base for museums and markets, or continue south to the Jesuit missions near Encarnación with a separate travel day.", "Usa Asunción como base para museos y mercados, o sigue hacia las misiones jesuíticas cercanas a Encarnación y reserva un día para el traslado."], ["culture", "private-tours", "multi-country"]],
]);

const centralAmerica = inRegion("central-america", [
  ["costa-rica", ["Costa Rica", "Costa Rica"], ["Combine Arenal’s volcanic landscape and forest walks with time in Monteverde or on the Pacific coast. Choose fewer bases if wildlife and slower mornings are priorities.", "Combina el paisaje volcánico del Arenal y sus senderos con Monteverde o la costa del Pacífico. Elige menos bases si prefieres ver fauna y empezar el día sin prisa."], ["adventure", "family", "private-tours"]],
  ["panama", ["Panama", "Panamá"], ["Start with Panama City, Casco Viejo and the Canal. With more time, choose between the cooler highlands of Boquete and the islands of Bocas del Toro.", "Empieza por Ciudad de Panamá, Casco Viejo y el Canal. Con más tiempo, elige entre el clima fresco de Boquete y las islas de Bocas del Toro."], ["culture", "private-tours", "multi-country"]],
  ["guatemala", ["Guatemala", "Guatemala"], ["Use Antigua as a base for colonial streets and volcano views, then choose Lake Atitlán or plan a separate stay in Petén for Tikal.", "Usa Antigua como base para recorrer sus calles y ver los volcanes. Después elige el lago de Atitlán o una estancia aparte en Petén para visitar Tikal."], ["culture", "adventure", "multi-country"]],
  ["belize", ["Belize", "Belice"], ["Pair the cayes and reef trips with a stay inland near San Ignacio. Tell us whether you want to snorkel, dive or spend more time at Maya sites.", "Combina los cayos y el arrecife con una estancia tierra adentro cerca de San Ignacio. Cuéntanos si prefieres snorkel, buceo o más tiempo en sitios mayas."], ["adventure", "beach-resorts", "family"]],
  ["el-salvador", ["El Salvador", "El Salvador"], ["Split your time between the Pacific surf coast and places such as Suchitoto or the Ruta de las Flores. Choose where to stay based on how often you want to be on the road.", "Reparte el viaje entre la costa de surf del Pacífico y lugares como Suchitoto o la Ruta de las Flores. Elige dónde hospedarte según cuánto quieras trasladarte."], ["adventure", "culture", "beach-resorts"]],
  ["honduras", ["Honduras", "Honduras"], ["Choose between the carved monuments of Copán and reef time in the Bay Islands, or connect them with enough room for the mainland-to-island transfer.", "Elige entre los monumentos tallados de Copán y el arrecife de las Islas de la Bahía, o combina ambos con tiempo para el traslado desde tierra firme."], ["adventure", "culture", "beach-resorts"]],
  ["nicaragua", ["Nicaragua", "Nicaragua"], ["Spend time around Granada and Lake Nicaragua, then consider Ometepe or the Pacific coast. Ferry and road timings can influence where you spend the night.", "Recorre Granada y el lago de Nicaragua, y luego considera Ometepe o la costa del Pacífico. Los horarios del ferry y los trayectos afectan dónde conviene dormir."], ["culture", "adventure", "multi-country"]],
]);

const caribbean = inRegion("caribbean", [
  ["dominican-republic", ["Dominican Republic", "República Dominicana"], ["Decide whether to stay by the beaches of Punta Cana, visit Santo Domingo’s historic quarter, or divide your time between the two.", "Elige entre hospedarte junto a las playas de Punta Cana, conocer la Zona Colonial de Santo Domingo o repartir el viaje entre ambos."], ["beach-resorts", "culture", "all-inclusive"]],
  ["punta-cana", ["Punta Cana", "Punta Cana"], ["Start with a beach and resort setup that feels right for your group. Room categories, dining plans and hotel transfers can make two similar-looking stays quite different.", "Empieza por una playa y un tipo de resort que le funcione a tu grupo. La habitación, los alimentos y los traslados pueden cambiar mucho dos estancias que parecen similares."], ["all-inclusive", "beach-resorts", "family", "groups"], undefined, ["dominican-republic"]],
  ["jamaica", ["Jamaica", "Jamaica"], ["Choose the Negril coast for sunsets, Montego Bay for a beach base, or a stay that includes time inland for waterfalls and local cooking.", "Elige Negril por sus atardeceres, Montego Bay como base de playa o una estancia que incluya cascadas y cocina local tierra adentro."], ["all-inclusive", "beach-resorts", "adventure"]],
  ["bahamas", ["Bahamas", "Bahamas"], ["Compare a stay near Nassau with time in the Exumas. If you want both, leave enough room for inter-island travel and any weather changes.", "Compara hospedarte cerca de Nassau con pasar tiempo en las Exumas. Si quieres ambas zonas, deja margen para traslados entre islas y cambios de clima."], ["beach-resorts", "family", "luxury"]],
  ["aruba", ["Aruba", "Aruba"], ["Choose between a livelier stay near Palm Beach and time around Eagle Beach, with a day for the island’s drier landscapes if you want to explore inland.", "Elige entre el ambiente de Palm Beach y una estancia cerca de Eagle Beach, con un día para conocer los paisajes más secos del interior."], ["beach-resorts", "luxury", "romantic"]],
  ["curacao", ["Curaçao", "Curazao"], ["Pair Willemstad’s waterfront architecture with beach days on the island’s west side. Choose a base that fits how often you want to drive to the coves.", "Combina la arquitectura frente al agua de Willemstad con días de playa al oeste. Elige una base según cuánto quieras conducir hasta las calas."], ["beach-resorts", "culture", "adventure"]],
  ["puerto-rico", ["Puerto Rico", "Puerto Rico"], ["Combine Old San Juan with El Yunque or make time for the coast. An island stay in Vieques or Culebra needs its own transfer and overnight plan.", "Combina el Viejo San Juan con El Yunque o dedica tiempo a la costa. Para quedarte en Vieques o Culebra, planea aparte el traslado y las noches."], ["culture", "beach-resorts", "family"]],
  ["saint-lucia", ["Saint Lucia", "Santa Lucía"], ["Decide between time around the Pitons near Soufrière and a resort stay farther north. Road transfer times matter if you want to explore both ends of the island.", "Elige entre los Pitons cerca de Soufrière y una estancia en resort al norte. Si quieres recorrer ambos extremos, considera los tiempos de traslado por carretera."], ["romantic", "luxury", "adventure"]],
  ["barbados", ["Barbados", "Barbados"], ["Balance the sheltered west coast with time in Bridgetown or the Atlantic-facing east coast near Bathsheba. Choose the shore according to the kind of beach day you want.", "Combina la costa oeste más resguardada con Bridgetown o la costa atlántica cerca de Bathsheba. Elige la zona según el tipo de día de playa que prefieras."], ["beach-resorts", "culture", "romantic"]],
  ["antigua-and-barbuda", ["Antigua & Barbuda", "Antigua y Barbuda"], ["Explore English Harbour from an Antigua base. If Barbuda is part of the plan, set aside time for the crossing and check conditions for the dates you’re considering.", "Conoce English Harbour desde una base en Antigua. Si quieres sumar Barbuda, reserva tiempo para el cruce y revisa las condiciones para tus fechas."], ["beach-resorts", "romantic", "luxury"]],
  ["turks-and-caicos", ["Turks & Caicos", "Islas Turcas y Caicos"], ["Start on Providenciales for Grace Bay and easy beach time. Plan separately for reef outings or a stay on another island in the archipelago.", "Empieza en Providenciales para conocer Grace Bay y descansar en la playa. Planea por separado las salidas al arrecife o una estancia en otra isla del archipiélago."], ["beach-resorts", "family", "luxury"]],
]);

export const places = [...mexico, ...southAmerica, ...centralAmerica, ...caribbean];
const byId = new Map(places.map((place) => [place.id, place]));
export const findPlace = (value: unknown) => typeof value === "string" ? byId.get(value) : undefined;
export const featuredPlaces = [
  "cancun-riviera-maya", "mexico-city", "punta-cana", "cartagena", "rio-de-janeiro", "costa-rica",
  "machu-picchu", "patagonia", "aruba", "los-cabos", "buenos-aires", "panama",
].map((id) => byId.get(id)!);
