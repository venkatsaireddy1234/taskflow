import { useEffect, useState } from "react";

type ProjectFormModalProps = {
  initialValues?: { name: string; description: string };
  isOpen: boolean;
  isSaving: boolean;
  title: string;
  onClose: () => void;
  onSubmit: (values: { name: string; description: string }) => Promise<void>;
};

const defaultProjectValues = {
  name: "",
  description: "",
};

export function ProjectFormModal({
  initialValues,
  isOpen,
  isSaving,
  title,
  onClose,
  onSubmit,
}: ProjectFormModalProps) {
  const resolvedInitialValues = initialValues ?? defaultProjectValues;
  const [values, setValues] = useState(resolvedInitialValues);
  const [error, setError] = useState("");

  useEffect(() => {
    setValues(resolvedInitialValues);
    setError("");
  }, [resolvedInitialValues, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal__header">
          <div>
            <p className="eyebrow">Project</p>
            <h3>{title}</h3>
          </div>
          <button className="ghost-button" onClick={onClose} type="button">
            Close
          </button>
        </div>

        <form
          className="form-grid"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!values.name.trim()) {
              setError("Project name is required.");
              return;
            }
            setError("");
            await onSubmit({ name: values.name.trim(), description: values.description.trim() });
          }}
        >
          <label className="field">
            <span>Name</span>
            <input
              value={values.name}
              onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
              placeholder="Launch checklist"
            />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea
              rows={4}
              value={values.description}
              onChange={(event) =>
                setValues((current) => ({ ...current, description: event.target.value }))
              }
              placeholder="What is this project for?"
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="primary-button" disabled={isSaving} type="submit">
            {isSaving ? "Saving..." : "Save project"}
          </button>
        </form>
      </div>
    </div>
  );
}
