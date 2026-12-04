import { useState } from "react";
import "../ButtonAdd/ButtonAdd.css";
import { Plataforma } from "../../../core/entities/plataformas.entity";
import { useModalForm } from "../../../hooks/useModalForm";
import { ModalForm } from "../ModalForm/ModalForm";
import { FormField, RequiredFieldsLegend } from "../FormField/FormField";
import { useTimedMessage } from "../../../hooks/useTimedMessage";
import { createRealtimeRecord } from "../../../firebase/realtimeRepository";

interface ButtonAddPlataformasProps {
  canWrite?: boolean;
}

export const ButtonAddPlataformas = ({ canWrite = true }: ButtonAddPlataformasProps) => {
  const { isOpen, open, close } = useModalForm();
  const { message, showMessage, clearMessage } = useTimedMessage();
  const [pending, setPending] = useState(false);

  const [formData, setFormData] = useState<Plataforma>({
    nombrePlataforma: "",
    descripcion: "",
    contacto: "",
    tipoPlataforma: "",
    industria: "",
    etapaCubre: "",
    montoPromedio: "",
    requisitosAcceso: "",
    costoComision: "",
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
      await createRealtimeRecord("plataformas", formData, { canWrite });
      setFormData({
        nombrePlataforma: "",
        descripcion: "",
        contacto: "",
        tipoPlataforma: "",
        industria: "",
        etapaCubre: "",
        montoPromedio: "",
        requisitosAcceso: "",
        costoComision: "",
        algoritmo: "",
      });
      showMessage({ type: "success", text: "¡Plataforma guardada con éxito!" });
    } catch (error) {
      console.error("Error al guardar plataforma:", error);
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
        aria-label="Agregar plataforma"
      >
        +
      </button>
      <ModalForm
        title="Agregar nueva Plataforma"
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

        <FormField label="Tipo de plataforma" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="tipoPlataforma"
              value={formData.tipoPlataforma}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Industria" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="industria"
              value={formData.industria}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Etapa que cubre" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="etapaCubre"
              value={formData.etapaCubre}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Monto promedio" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="montoPromedio"
              value={formData.montoPromedio}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Requisitos de acceso" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="requisitosAcceso"
              value={formData.requisitosAcceso}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Costo/Comisión" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="costoComision"
              value={formData.costoComision}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Algoritmo" required>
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
