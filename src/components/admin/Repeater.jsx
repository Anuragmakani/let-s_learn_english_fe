import { Plus, Trash2 } from 'lucide-react';

const getValue = (item, path) => path.split('.').reduce((value, key) => value?.[key], item) ?? '';

// Immutably sets "a" or "a.b" on an object.
const setValue = (item, path, value) => {
  const [head, tail] = path.split('.');
  return { ...item, [head]: tail ? { ...item[head], [tail]: value } : value };
};

export function Field({ field, value, onChange, required = field.required }) {
  const props = {
    className: field.type === 'select' ? 'select' : 'input',
    value,
    required,
    onChange: (e) => onChange(e.target.value),
  };
  let control;
  if (field.type === 'select') {
    control = (
      <select {...props}>
        {field.options.map((option) => <option key={option}>{option}</option>)}
      </select>
    );
  } else if (field.type === 'textarea') {
    control = <textarea {...props} rows={2} maxLength={field.max} />;
  } else {
    control = <input {...props} maxLength={field.max} placeholder={field.placeholder} />;
  }
  return (
    <label className={`field ${field.wide ? 'wide' : ''}`}>
      <span>{field.label}{required ? ' *' : ''}</span>
      {control}
    </label>
  );
}

// Editable list of sub-documents (definitions, examples, synonyms, ...).
export default function Repeater({ title, fields, items, blank, onChange, min = 0 }) {
  const update = (index, next) => onChange(items.map((item, i) => (i === index ? next : item)));

  return (
    <fieldset className="card form">
      <legend>{title}</legend>
      {items.map((item, index) => (
        // Rows have no ids; inputs are controlled, so index keys are safe here.
        <div className="repeater-row" key={index}>
          <div className="form-grid">
            {fields.map((field) => (
              <Field
                key={field.key}
                field={field}
                value={getValue(item, field.key)}
                onChange={(value) => update(index, setValue(item, field.key, value))}
              />
            ))}
          </div>
          {items.length > min && (
            <button type="button" className="btn btn-sm btn-danger" onClick={() => onChange(items.filter((_, i) => i !== index))}>
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>
      ))}
      <button type="button" className="btn btn-soft btn-sm" onClick={() => onChange([...items, structuredClone(blank)])}>
        <Plus size={14} /> Add another
      </button>
    </fieldset>
  );
}
