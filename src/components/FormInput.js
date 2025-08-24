import React from "react";

function FormInput({
  id,
  label,
  type,
  placeholder,
  rows,
  value,
  onChange,
  onFocus,
  onBlur,
  isActive,
}) {
  return (
    <div className={`form-group ${isActive ? "form-group-active" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {type === "textarea" ? (
        <textarea
          id={id}
          name={id}
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => onFocus(id)}
          onBlur={onBlur}
          className={isActive ? "form-input-active" : ""}
        />
      ) : (
        <input
          type="text"
          id={id}
          name={id}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => onFocus(id)}
          onBlur={onBlur}
          className={isActive ? "form-input-active" : ""}
        />
      )}
    </div>
  );
}

export default FormInput;
