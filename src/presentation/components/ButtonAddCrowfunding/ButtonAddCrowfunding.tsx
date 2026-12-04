import { useState } from "react";
import "../ButtonAdd/ButtonAdd.css";
import { Crowfunding } from "../../../core/entities/crowfunding.entity";
import { useModalForm } from "../../../hooks/useModalForm";
import { ModalForm } from "../ModalForm/ModalForm";
import { FormField, RequiredFieldsLegend } from "../FormField/FormField";
import { useTimedMessage } from "../../../hooks/useTimedMessage";
import { createRealtimeRecord } from "../../../firebase/realtimeRepository";

interface ButtonAddCrowfundingProps {
  canWrite?: boolean;
}

export const ButtonAddCrowfunding = ({ canWrite = true }: ButtonAddCrowfundingProps) => {
  const { isOpen, open, close } = useModalForm();
  const { message, showMessage, clearMessage } = useTimedMessage();
  const [pending, setPending] = useState(false);

  const [formData, setFormData] = useState<Crowfunding>({
    nombrePlataforma: "",
    descripcion: "",
    contacto: "",
    facilidadUso: "",
    comisiones: "",
    algoritmo: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) {
      return;
    }

    setPending(true);

    try {
      await createRealtimeRecord("crowfundings", formData, { canWrite });
      setFormData({
        nombrePlataforma: "",
        descripcion: "",
        contacto: "",
        facilidadUso: "",
        comisiones: "",
        algoritmo: "",
      });
      showMessage({ type: "success", text: "¡Crowfunding guardado con éxito!" });
    } catch (error) {
      console.error("Error al guardar crowfunding:", error);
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
        aria-label="Agregar crowdfunding"
      >
        +
      </button>
      <ModalForm
        title="Agregar nuevo crowdfunding"
        isOpen={isOpen}
        message={message}
        pending={pending}
        onClose={handleClose}
        onSubmit={handleSubmit}
        pendingLabel="Guardando..."
      >
        <RequiredFieldsLegend />

        <FormField label="Nombre de la plataforma" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="nombrePlataforma"
              value={formData.nombrePlataforma}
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

        <FormField label="Facilidad de uso" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="facilidadUso"
              value={formData.facilidadUso}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Comisiones" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="comisiones"
              value={formData.comisiones}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Algoritmos" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="algoritmo"
              value={formData.algoritmo}
              onChange={handleChange}
            />
          )}
        </FormField>
      </ModalForm>
    </>
  );
};
