/**
 * EditableField — inline editable text block
 * Shows plain text when editMode=false, contentEditable div when true.
 * onChange fires with new text content.
 */
import { useRef, useEffect } from "react";

interface Props {
  value: string;
  editMode: boolean;
  onChange: (val: string) => void;
  style?: React.CSSProperties;
  tag?: "p" | "div" | "span" | "td";
  multiline?: boolean;
}

export default function EditableField({
  value,
  editMode,
  onChange,
  style = {},
  tag = "div",
  multiline = true,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  // Sync external value into DOM when not focused
  useEffect(() => {
    if (ref.current && !editMode) {
      ref.current.innerText = value;
    }
  }, [value, editMode]);

  // Set initial content when entering edit mode
  useEffect(() => {
    if (ref.current && editMode) {
      if (ref.current.innerText !== value) {
        ref.current.innerText = value;
      }
      // Place cursor at end
      ref.current.focus();
      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(ref.current);
      range.collapse(false);
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [editMode]);

  const editStyle: React.CSSProperties = editMode ? {
    outline: "2px solid #c8a84b",
    borderRadius: 3,
    padding: "2px 4px",
    margin: "-2px -4px",
    backgroundColor: "#fffbf0",
    cursor: "text",
    whiteSpace: multiline ? "pre-wrap" : "nowrap",
    minWidth: 40,
    display: "inline-block",
  } : {};

  const combined = { ...style, ...editStyle };

  const commonProps = {
    ref: ref as React.RefObject<any>,
    contentEditable: editMode,
    suppressContentEditableWarning: true,
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      if (editMode) onChange(e.currentTarget.innerText.trim());
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (!multiline && e.key === "Enter") e.preventDefault();
    },
    style: combined,
    dangerouslySetInnerHTML: editMode ? undefined : { __html: value },
  };

  if (editMode) {
    // When editing, use innerText (set via useEffect above)
    const Tag = tag as any;
    return <Tag {...commonProps} dangerouslySetInnerHTML={undefined}>{value}</Tag>;
  }

  const Tag = tag as any;
  return <Tag {...commonProps} />;
}
