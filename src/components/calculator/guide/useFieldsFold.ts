import { useEffect, useRef, useState } from "react";

export const FIELDS_ID = "todos-os-campos";

/** The full form: closed until the visitor asks for it, and then scrolled to the part they want. */
export function useFieldsFold() {
  const [isOpen, setIsOpen] = useState(false);
  const targetRef = useRef(FIELDS_ID);

  useEffect(() => {
    if (!isOpen) return;
    document.getElementById(targetRef.current)?.scrollIntoView({ block: "start" });
    targetRef.current = FIELDS_ID;
  }, [isOpen]);

  return {
    isOpen,
    setIsOpen,
    /** Opens the form at one of its sections. */
    openAt(sectionId: string) {
      targetRef.current = sectionId;
      setIsOpen(true);
    },
  };
}

export type FieldsFold = ReturnType<typeof useFieldsFold>;
