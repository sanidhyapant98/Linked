import React, { useState } from "react";
import { useToast } from "../../context/ToastContext";
import { Button, ButtonSize, ButtonVariant } from "../ui/Button";
import { CheckIcon, CopyIcon } from "../ui/Icons";

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
  iconOnly?: boolean;
  ariaLabel?: string;
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  return ok;
}

export const CopyButton: React.FC<CopyButtonProps> = ({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  size = "sm",
  variant = "secondary",
  iconOnly = false,
  ariaLabel = "Copy short link to clipboard",
}) => {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async () => {
    try {
      await copyToClipboard(text);
      setCopied(true);
      showToast("Short link copied to clipboard", "success");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("Failed to copy link to clipboard", "error");
    }
  };

  return (
    <Button
      variant={copied ? "success-soft" : variant}
      size={size}
      iconOnly={iconOnly}
      onClick={handleCopy}
      aria-label={ariaLabel}
      title={copied ? copiedLabel : ariaLabel}
      leftIcon={copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
    >
      {!iconOnly && (copied ? copiedLabel : label)}
    </Button>
  );
};
