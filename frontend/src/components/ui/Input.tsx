import React, { useId } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightElement, id, className = "", ...rest }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    const describedBy = [error ? errorId : "", hint ? hintId : ""].filter(Boolean).join(" ") || undefined;

    const inputClasses = [
      "field__input",
      leftIcon ? "field__input--with-left" : "",
      rightElement ? "field__input--with-right" : "",
      error ? "field__input--error" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className="field">
        {label && (
          <label className="field__label" htmlFor={inputId}>
            {label}
          </label>
        )}
        <div className="field__control">
          {leftIcon && <span className="field__icon">{leftIcon}</span>}
          <input
            ref={ref}
            id={inputId}
            className={inputClasses}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={describedBy}
            {...rest}
          />
          {rightElement && <div className="field__right">{rightElement}</div>}
        </div>
        {error && (
          <span id={errorId} className="field__error" role="alert">
            {error}
          </span>
        )}
        {!error && hint && (
          <span id={hintId} className="field__hint">
            {hint}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
