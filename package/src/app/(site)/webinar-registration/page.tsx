import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageSeo";
import WebinarRegistrationClient from "./WebinarRegistrationClient";

export const metadata: Metadata = pageMetadata("/webinar-registration", {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
});

export default function WebinarRegistrationPage() {
  return <WebinarRegistrationClient />;
}
