import { Field, TextArea } from "@/components/ui/form-field";
import { sizeOptions, speciesOptions, type CareProfile } from "./model";

export function EssentialFields({ profile, onChange, includePublicDetails = false }: { profile: CareProfile; onChange: (update: Partial<CareProfile>) => void; includePublicDetails?: boolean }) {
  return <div className="form-stack">
    <Field label="Nombre público" maxLength={100} value={profile.publicName} onChange={(event) => onChange({ publicName: event.target.value })} placeholder="Así conocerán tu servicio" />
    <TextArea label="Presentación" maxLength={2000} value={profile.description} onChange={(event) => onChange({ description: event.target.value })} placeholder="Comparte cómo cuidas y qué hace especial tu servicio" />
    <div className="form-grid"><Field label="Ciudad" maxLength={100} value={profile.city} onChange={(event) => onChange({ city: event.target.value })} /><Field label="Experiencia" maxLength={200} value={profile.experience} onChange={(event) => onChange({ experience: event.target.value })} placeholder="Ej. 3 años cuidando gatos" /></div>
    <fieldset className="choice-field"><legend>Especies atendidas</legend><div className="choice-row">{speciesOptions.map((species) => <label key={species} className="check-pill"><input type="checkbox" checked={profile.species.includes(species)} onChange={(event) => onChange({ species: event.target.checked ? [...profile.species, species] : profile.species.filter((item) => item !== species) })} />{species}</label>)}</div></fieldset>
    {includePublicDetails && <><Field label="Zona general" maxLength={150} value={profile.generalArea} onChange={(event) => onChange({ generalArea: event.target.value })} hint="Indica un sector o barrio, sin dirección exacta." /><fieldset className="choice-field"><legend>Tamaños admitidos</legend><div className="choice-row">{sizeOptions.map((size) => <label className="check-pill" key={size}><input type="checkbox" checked={profile.sizes.includes(size)} onChange={(event) => onChange({ sizes: event.target.checked ? [...profile.sizes, size] : profile.sizes.filter((item) => item !== size) })} />{size}</label>)}</div></fieldset><p className="small-note">Comparte solo información de tu servicio. La comunicación y el intercambio de datos de contacto se realizan dentro de Nidú.</p></>}
  </div>;
}
