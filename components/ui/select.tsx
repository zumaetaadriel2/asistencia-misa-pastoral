"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { claseInput } from "./base";

/** <select> con el mismo estilo que los campos de texto. `className` solo para el ancho. Acepta `ref` (React 19). */
export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(claseInput, "min-h-11 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed", className)} {...props} />;
}
