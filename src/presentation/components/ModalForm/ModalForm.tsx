import type { FormEvent, ReactNode } from "react";
import type { TimedMessage } from "../../../hooks/useTimedMessage";

interface ModalFormProps {
  title: string;
  isOpen: boolean;
  message: TimedMessage | null;
  pending?: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
}

export const ModalForm = ({
  title,
  isOpen,
  message,
  pending = false,
  onClose,
  onSubmit,
  children,
  submitLabel = "Guardar",
  pendingLabel = "Guardando...",
}: ModalFormProps) => {
  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    if (!pending) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <h2 className="mb-5 text-center">{title}</h2>

        {message && (
          <div
            className={`feedback-message ${message.type}`}
            role={message.type === "error" ? "alert" : "status"}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={onSubmit}>
          {children}
          <button type="submit" className="modal-submit" disabled={pending}>
            {pending ? pendingLabel : submitLabel}
          </button>
        </form>

        <button onClick={handleClose} className="close-button" disabled={pending}>
          Cerrar
        </button>
      </div>
    </div>
  );
};
