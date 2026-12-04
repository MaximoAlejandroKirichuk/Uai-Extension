import { useState } from "react";
import "./ButtonAdd.css";
import { Universidad } from "../../../core/entities/universidad.entity";
import { useModalForm } from "../../../hooks/useModalForm";
import { ModalForm } from "../ModalForm/ModalForm";
import { FormField, RequiredFieldsLegend } from "../FormField/FormField";
import { useTimedMessage } from "../../../hooks/useTimedMessage";
import { createRealtimeRecord } from "../../../firebase/realtimeRepository";

interface ButtonAddProps {
  canWrite?: boolean;
}

export const ButtonAdd = ({ canWrite = true }: ButtonAddProps) => {
  const { isOpen, open, close } = useModalForm();
  const { message, showMessage, clearMessage } = useTimedMessage();
  const [pending, setPending] = useState(false);

  const [formData, setFormData] = useState<Universidad>({
    nombre: "",
    descripcion: "",
    contacto: "",
    redes: {
      linkedin: "",
      instagram: "",
      x: ""
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    if (["linkedin", "instagram", "x"].includes(name)) {
      setFormData((prev) => ({
        ...prev,
        redes: {
          ...prev.redes,
          [name]: value
        }
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) {
      return;
    }

    setPending(true);

    const universidadData: Universidad = {
      nombre: formData.nombre,
      descripcion: formData.descripcion,
      contacto: formData.contacto,
      redes: {
        linkedin: formData.redes?.linkedin,
        instagram: formData.redes?.instagram,
        x: formData.redes?.x
      }
    };

    try {
      await createRealtimeRecord("universidades", universidadData, { canWrite });
      setFormData({
        nombre: "",
        descripcion: "",
        contacto: "",
        redes: {
          linkedin: "",
          instagram: "",
          x: ""
        }
      });
      showMessage({ type: "success", text: "¡Guardado con éxito!" });
    } catch (error) {
      console.error("Error al guardar:", error);
      showMessage({ type: "error", text: "Error al guardar los datos." });
    } finally {
      setPending(false);
    }
  };

  const handleOpen = () => {
    clearMessage();
    open();
  };

  const handleClose = () => {
    clearMessage();
    close();
  };

  if (!canWrite) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className="floating-button"
        onClick={handleOpen}
        aria-label="Agregar universidad"
      >
        +
      </button>
      <ModalForm
        title="Agregar nueva universidad"
        isOpen={isOpen}
        message={message}
        pending={pending}
        onClose={handleClose}
        onSubmit={handleSubmit}
        pendingLabel="Guardando..."
      >
        <RequiredFieldsLegend />

        <FormField label="Nombre de la universidad" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Contacto">
          {(field) => (
            <input
              {...field}
              type="text"
              name="contacto"
              value={formData.contacto}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="LinkedIn" hint="Incluí https:// al principio.">
          {(field) => (
            <input
              {...field}
              type="url"
              inputMode="url"
              autoComplete="url"
              name="linkedin"
              placeholder="https://linkedin.com/company/..."
              value={formData.redes?.linkedin}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Instagram">
          {(field) => (
            <input
              {...field}
              type="url"
              inputMode="url"
              autoComplete="url"
              name="instagram"
              placeholder="https://instagram.com/..."
              value={formData.redes?.instagram}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="X (Twitter)">
          {(field) => (
            <input
              {...field}
              type="url"
              inputMode="url"
              autoComplete="url"
              name="x"
              placeholder="https://x.com/..."
              value={formData.redes?.x}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Descripción" required>
          {(field) => (
            <textarea
              {...field}
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
            />
          )}
        </FormField>
      </ModalForm>
    </>
  );
};
