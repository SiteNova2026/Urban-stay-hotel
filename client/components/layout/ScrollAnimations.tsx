"use client";

import { useEffect } from "react";
import { initScrollAnimations } from "../../utils/js/scrollAnimations";

export default function ScrollAnimations() {
  useEffect(() => {
    const observer = initScrollAnimations();

    return () => {
      observer?.disconnect();
    };
  }, []);

  return null;
}
