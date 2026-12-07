import type { Metadata } from "next";
import { V3Home } from "../v3/V3Home";

export const metadata: Metadata = {
  alternates: { canonical: "/", languages: { en: "/", fr: "/fr", "x-default": "/" } },
};

export default function Page() {
  return <V3Home lang="en" />;
}
