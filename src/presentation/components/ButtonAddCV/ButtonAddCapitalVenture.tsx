import { useState } from "react";
import "../ButtonAdd/ButtonAdd.css";
import { CapitalVentures } from "../../../core/entities/capitalVentures.entity";
import { useModalForm } from "../../../hooks/useModalForm";
import { ModalForm } from "../ModalForm/ModalForm";
import { FormField, RequiredFieldsLegend } from "../FormField/FormField";
import { useTimedMessage } from "../../../hooks/useTimedMessage";
import { createRealtimeRecord } from "../../../firebase/realtimeRepository";

interface ButtonAddCapitalVenturesProps {
  canWrite?: boolean;
}

export const ButtonAddCapitalVentures = ({ canWrite = true }: ButtonAddCapitalVenturesProps) => {
  const { isOpen, open, close } = useModalForm();
  const { message, showMessage, clearMessage } = useTimedMessage();
  const [pending, setPending] = useState(false);

  const [formData, setFormData] = useState<CapitalVentures>({
    nombre: "",
    sitioWeb: "",
    contacto: "",
    region: "",
    tipoInversion: "",
    foco: "",
    etapa: "",
    montoPromedio: "",
    perfilBuscado: "",
    convocatoria: "",
    comentario: "",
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
      await createRealtimeRecord("capitalVentures", formData, { canWrite });
      setFormData({
        nombre: "",
        sitioWeb: "",
        contacto: "",
        region: "",
        tipoInversion: "",
        foco: "",
        etapa: "",
        montoPromedio: "",
        perfilBuscado: "",
        convocatoria: "",
        comentario: "",
        algoritmo: "",
      });
      showMessage({ type: "success", text: "¡Capital Venture guardado con éxito!" });
    } catch (error) {
      console.error("Error al guardar capital venture:", error);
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
        aria-label="Agregar capital de riesgo"
      >
        +
      </button>
      <ModalForm
        title="Agregar nuevo Capital Venture"
        isOpen={isOpen}
        message={message}
        pending={pending}
        onClose={handleClose}
        onSubmit={handleSubmit}
        pendingLabel="Guardando..."
      >
        <RequiredFieldsLegend />

        <FormField label="Nombre" required>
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

        <FormField label="Sitio web" required hint="Incluí https:// al principio.">
          {(field) => (
            <input
              {...field}
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://..."
              name="sitioWeb"
              value={formData.sitioWeb}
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

        <FormField label="Región" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="region"
              value={formData.region}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Tipo de inversión" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="tipoInversion"
              value={formData.tipoInversion}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Foco" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="foco"
              value={formData.foco}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Etapa" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="etapa"
              value={formData.etapa}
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

        <FormField label="Perfil buscado" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="perfilBuscado"
              value={formData.perfilBuscado}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Convocatoria" required>
          {(field) => (
            <input
              {...field}
              type="text"
              name="convocatoria"
              value={formData.convocatoria}
              onChange={handleChange}
            />
          )}
        </FormField>

        <FormField label="Comentario" required>
          {(field) => (
            <textarea
              {...field}
              name="comentario"
              value={formData.comentario}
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
