import { profileRequirements, sizeOptions, speciesOptions, weekdays, type CareProfile, type Modality, type Service } from "./model";

// Public allowlist: never spread the private profile or account into this DTO.
export type PublicCareProfile = {
  modality: Modality; publicName: string; description: string; city: string; generalArea: string;
  experience: string; species: string[]; sizes: string[]; photos: { url: string }[];
  services: { name: string; price: number; unit: Service["unit"] }[];
  coverage: string; visitDuration: number | null; facilities: string; capacity: number | null; conditions: string;
  availability: { days: string[]; start: string; end: string; blockedDates: string[] };
};
const contactPatterns = [
  /[\w.+-]+\s*@\s*[\w.-]+/iu,
  /(?:https?:\/\/|www\.|mailto:|tel:|wa\.me|whatsapp|instagram|facebook|tiktok|telegram|@[\w])/iu,
  /\b[\w-]+\.(?:com|co|net|org|io|me)(?:\b|\/)/iu,
  /(?:\+?\d[\s().-]*){7,}/u,
  /\b(?:c[eé]dula|nit|pasaporte|documento|tel[eé]fono|celular|correo|email)\s*(?:es|n[uú]mero|no\.?|:|#)?\s*[\w@.+-]*\d/iu,
  /\b(?:calle|carrera|cra\.?|cl\.?|avenida|av\.?|transversal|diagonal|direcci[oó]n)\s*\d/iu,
  /\b(?:apartamento|apto\.?|casa|local|interior|torre)\s*(?:n[oú]mero|no\.?|#)?\s*\d/iu,
];
const normalized = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/gi, "").toLowerCase();
export function containsPrivateContent(value: string, privateValues: readonly string[] = []): boolean {
  return contactPatterns.some((pattern) => pattern.test(value)) || privateValues.some((privateValue) => {
    const token = normalized(privateValue);
    return token.length >= 3 && normalized(value).includes(token);
  });
}
export function publicContentIssues(profile: CareProfile, privateValues: readonly string[] = []): string[] {
  const fields: [string, string][] = [["Nombre público", profile.publicName], ["Presentación", profile.description], ["Ciudad", profile.city], ["Zona general", profile.generalArea], ["Experiencia", profile.experience], ["Condiciones de atención", profile.conditions]];
  fields.push(profile.modality === "domicilio" ? ["Zonas de desplazamiento", profile.coverage] : ["Instalaciones", profile.facilities]);
  profile.services.filter((service) => service.enabled).forEach((service, index) => fields.push([`Servicio ${index + 1}`, service.name]));
  return fields.filter(([, value]) => containsPrivateContent(value, privateValues)).map(([label]) => label);
}
const positiveInteger = (value: string) => Number.isSafeInteger(Number(value)) && Number(value) > 0 ? Number(value) : null;
export function toPublicProfile(profile: CareProfile, privateValues: readonly string[] = []): PublicCareProfile {
  const safe = (value: string) => containsPrivateContent(value, privateValues) ? "" : value.trim();
  return {
    modality: profile.modality, publicName: safe(profile.publicName), description: safe(profile.description), city: safe(profile.city), generalArea: safe(profile.generalArea), experience: safe(profile.experience),
    species: speciesOptions.filter((value) => profile.species.includes(value)), sizes: sizeOptions.filter((value) => profile.sizes.includes(value)),
    photos: profile.photos.filter((photo) => photo.url.startsWith("blob:")).map((photo) => ({ url: photo.url })),
    services: profile.services.filter((service) => service.enabled && safe(service.name) && positiveInteger(service.price)).map((service) => ({ name: safe(service.name), price: Number(service.price), unit: service.unit })),
    coverage: profile.modality === "domicilio" ? safe(profile.coverage) : "", visitDuration: profile.modality === "domicilio" ? positiveInteger(profile.visitDuration) : null,
    facilities: profile.modality !== "domicilio" ? safe(profile.facilities) : "", capacity: profile.modality !== "domicilio" ? positiveInteger(profile.capacity) : null,
    conditions: safe(profile.conditions), availability: {
      days: weekdays.filter((day) => profile.availability.days.includes(day)),
      start: /^\d{2}:\d{2}$/.test(profile.availability.start) ? profile.availability.start : "",
      end: /^\d{2}:\d{2}$/.test(profile.availability.end) ? profile.availability.end : "",
      blockedDates: profile.availability.blockedDates.filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date)),
    },
  };
}
export function canShowInSession(profile: CareProfile, privateValues: readonly string[] = []): boolean {
  return profileRequirements(profile).every((item) => item.complete) && publicContentIssues(profile, privateValues).length === 0;
}
export function shareableProfileSummary(profile: PublicCareProfile): string {
  return [profile.publicName, profile.city, profile.description, ...profile.services.map((service) => `${service.name}: ${service.price.toLocaleString("es-CO")} COP / ${service.unit}`)].filter(Boolean).join("\n");
}
