import React from "react";
import FormInput from "./FormInput";

function FormsColumn({
  spec,
  formState,
  onChange,
  onFocus,
  onBlur,
  activeFormField,
}) {
  return (
    <div className="forms-column">
      <header className="form-header">
        <h1>{spec.header.title}</h1>
        <p>{spec.header.subtitle}</p>
      </header>
      <form className="spec-form">
        {spec.questions.map((question) => (
          <FormInput
            key={question.id}
            id={question.id}
            label={question.label}
            type={question.type}
            placeholder={question.placeholder}
            rows={question.rows}
            value={formState[question.id] || ""}
            onChange={onChange}
            onFocus={onFocus}
            onBlur={onBlur}
            isActive={activeFormField === question.id}
          />
        ))}
      </form>
    </div>
  );
}

export default FormsColumn;
