export const modalities = [
  { id: "domicilio", name: "Cuidado a domicilio", shortName: "Domicilio", description: "Visita y cuida mascotas en su propio hogar.", image: "/brand/cat.webp", alt: "Una persona acaricia a un gato en casa", tone: "mint" },
  { id: "hogar", name: "Hogar de cuidado", shortName: "Hogar", description: "Recibe mascotas en la calidez de tu vivienda.", image: "/brand/home.webp", alt: "Un perro acompañado en un hogar", tone: "coral" },
  { id: "guarderia", name: "Guardería u hotel", shortName: "Guardería", description: "Ofrece cuidado en instalaciones especializadas.", image: "/brand/garden.webp", alt: "Dos perros juegan al aire libre", tone: "lime" },
] as const;
export type Modality = typeof modalities[number]["id"];
export const speciesOptions = ["Perros", "Gatos", "Conejos", "Aves", "Otras especies"] as const;
export const sizeOptions = ["Pequeños", "Medianos", "Grandes"] as const;
export const weekdays = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;
export type ProfileStatus = "draft" | "published";
export type Service = { id: string; name: string; enabled: boolean; price: string; unit: "visita" | "día" | "noche" | "hora" };
export type LocalPhoto = { id: string; name: string; url: string };
export type CareProfile = {
  modality: Modality; status: ProfileStatus; publicName: string; description: string; city: string; generalArea: string; species: string[]; sizes: string[]; experience: string;
  photos: LocalPhoto[]; services: Service[]; coverage: string; visitDuration: string; facilities: string; capacity: string; conditions: string;
  availability: { days: string[]; start: string; end: string; blockedDates: string[] }; requirementsAccepted: boolean;
};
export function createProfile(modality: Modality): CareProfile {
  return { modality, status: "draft", publicName: "", description: "", city: "", generalArea: "", species: [], sizes: [], experience: "", photos: [], services: [], coverage: "", visitDuration: "", facilities: "", capacity: "", conditions: "", availability: { days: [], start: "09:00", end: "17:00", blockedDates: [] }, requirementsAccepted: false };
}
export function uniqueModalities(selected: readonly Modality[]): Modality[] {
  return modalities.filter((item) => selected.includes(item.id)).map((item) => item.id);
}
export function profileRequirements(profile: CareProfile) {
  const positiveInteger = (value: string) => Number.isSafeInteger(Number(value)) && Number(value) > 0;
  const enabledServices = profile.services.filter((service) => service.enabled);
  return [
    { label: "Completar presentación, ciudad, experiencia y especies", complete: !!(profile.publicName.trim() && profile.description.trim() && profile.city.trim() && profile.experience.trim() && profile.species.length) },
    { label: "Añadir al menos una fotografía", complete: profile.photos.length > 0 },
    { label: "Definir servicios habilitados con nombre y tarifa válidos", complete: enabledServices.length > 0 && enabledServices.every((service) => !!service.name.trim() && positiveInteger(service.price)) },
    { label: profile.modality === "domicilio" ? "Definir zonas y duración de las visitas" : "Describir instalaciones, capacidad y condiciones", complete: profile.modality === "domicilio" ? !!(profile.coverage.trim() && positiveInteger(profile.visitDuration)) : !!(profile.facilities.trim() && positiveInteger(profile.capacity) && profile.conditions.trim()) },
    { label: "Definir días y horario de disponibilidad", complete: !!(profile.availability.days.length && profile.availability.start && profile.availability.end && profile.availability.start < profile.availability.end) },
    { label: "Revisar los requisitos de publicación", complete: profile.requirementsAccepted },
  ];
}
export function profileProgress(profile: CareProfile) {
  const requirements = profileRequirements(profile);
  return Math.round(requirements.filter((item) => item.complete).length / requirements.length * 100);
}
