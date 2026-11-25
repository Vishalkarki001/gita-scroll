import { notFound } from "next/navigation";

/**
 * Any URL that matches no page lands here, so the 404 is rendered by [lang]/not-found.tsx
 * inside our layout and in the visitor's language (the root layout lives under [lang]).
 */
export default function CatchAll() {
  notFound();
}
