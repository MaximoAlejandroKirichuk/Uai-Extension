import { useState } from "react";
import "../ButtonAdd/ButtonAdd.css";
import { OrganismoEstado } from "../../../core/entities/organismosEstado.entity";
import { useModalForm } from "../../../hooks/useModalForm";
import { ModalForm } from "../ModalForm/ModalForm";
import { FormField, RequiredFieldsLegend } from "../FormField/FormField";
import { useTimedMessage } from "../../../hooks/useTimedMessage";
import { createRealtimeRecord } from "../../../firebase/realtimeRepository";

interface ButtonAddOrganismoEstadoProps {
  canWrite?: boolean;
}

export const ButtonAddOrganismoEstado = ({ canWrite = true }: ButtonAddOrganismoEstadoProps) => {
  const { isOpen, open, close } = useModalForm();
  const { message, showMessage, clearMessage } = useTimedMessage();
  const [pending, setPending] = useState(false);

  const [formData, setFormData] = useState<OrganismoEstado>({
    nombre: "",
    area: "",
    descripcion: "",
    programas: "",
    tiposFinanciamiento: "",
    fechasRelevantes: "",
    requisitosAcceso: "",
    contacto: "",
    enlaces: "",
    estadoSeguimiento: "",
    beneficiarios: "",
    alianzas: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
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
      await createRealtimeRecord("organismosEstado", formData, { canWrite });
      setFormData({
        nombre: "",
        area: "",
        descripcion: "",
        programas: "",
        tiposFinanciamiento: "",
        fechasRelevantes: "",
        requisitosAcceso: "",
        contacto: "",
        enlaces: "",
        estadoSeguimiento: "",
        beneficiarios: "",
        alianzas: "",
      });
      showMessage({ type: "success", text: "¡Organismo guardado con éxito!" });
    } catch (error) {
      console.error("Error al guardar organismo:", error);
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
        aria-label="Agregar organismo del Estado"
      >
        +
      </button>

      <ModalForm
        title="Agregar nuevo Organismo del Estado"
        isOpen={isOpen}
        message={message}
        pending={pending}
        onClose={handleClose}
        onSubmit={handleSubmit}
        pendingLabel="Guardando..."
      >
        <RequiredFieldsLegend />

        <FormField label="Nombre del organismo" required>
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

        <FormField label="Área o dependencia" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="area"
              value={formData.area}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Descripción general" required>
          {(field) => (
            <textarea
              {...field}
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Programas o líneas de apoyo">
          {(field) => (
            <textarea
              {...field}
              name="programas"
              value={formData.programas}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Tipos de financiamiento">
          {(field) => (
            <input
              {...field}
              type="text"
              name="tiposFinanciamiento"
              value={formData.tiposFinanciamiento}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Fechas relevantes">
          {(field) => (
            <input
              {...field}
              type="text"
              name="fechasRelevantes"
              value={formData.fechasRelevantes}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Requisitos para acceder">
          {(field) => (
            <textarea
              {...field}
              name="requisitosAcceso"
              value={formData.requisitosAcceso}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Contacto oficial">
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

        <FormField label="Enlaces útiles">
          {(field) => (
            <input
              {...field}
              type="text"
              name="enlaces"
              value={formData.enlaces}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Estado / seguimiento">
          {(field) => (
            <input
              {...field}
              type="text"
              name="estadoSeguimiento"
              value={formData.estadoSeguimiento}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Beneficiarios objetivo">
          {(field) => (
            <input
              {...field}
              type="text"
              name="beneficiarios"
              value={formData.beneficiarios}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Alianzas o colaboraciones">
          {(field) => (
            <input
              {...field}
              type="text"
              name="alianzas"
              value={formData.alianzas}
              onChange={handleChange}
            />
          )}
        </FormField>
      </ModalForm>
    </>
  );
};
