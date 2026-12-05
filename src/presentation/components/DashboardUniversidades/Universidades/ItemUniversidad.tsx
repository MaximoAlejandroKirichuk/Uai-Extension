import { Universidad } from "../../../../core/entities/universidad.entity";
import { CARD_LINK_CLASS, CardDescription, DashboardItemCard } from "../../internal-shell";

interface Props {
  uni: Universidad;
  id: string;
  onDelete: (id: string) => void;
  canDelete?: boolean;
}

export const ItemUniversidad = ({ uni, id, onDelete, canDelete = true }: Props) => {
  return (
    <DashboardItemCard
      title={uni.nombre}
      deleteLabel={`Eliminar ${uni.nombre}`}
      onDelete={() => onDelete(id)}
      canDelete={canDelete}
      footer={
        <>
          {uni.redes?.linkedin && (
            <a
              href={uni.redes.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={CARD_LINK_CLASS}
            >
              LinkedIn
            </a>
          )}
          {uni.redes?.instagram && (
            <a
              href={uni.redes.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className={CARD_LINK_CLASS}
            >
              Instagram
            </a>
          )}
          {uni.redes?.x && (
            <a
              href={uni.redes.x}
              target="_blank"
              rel="noopener noreferrer"
              className={CARD_LINK_CLASS}
            >
              X
            </a>
          )}
        </>
      }
    >
      <CardDescription>{uni.descripcion}</CardDescription>

      {uni.contacto && (
        <p className="text-[color:var(--color-text)]">
          <span className="font-semibold">Contacto:</span> {uni.contacto}
        </p>
      )}
    </DashboardItemCard>
  );
};
