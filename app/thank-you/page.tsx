import type { Metadata } from "next";
import { Suspense } from "react";
import ThankYouPage from "@/components/ThankYouPage";

export const metadata: Metadata = {
  title: "Thank You | RichMan Interiors Dubai",
  description:
    "Thank you for contacting RichMan Interiors. We have received your submission and will be in touch shortly.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ThankYouPage />
    </Suspense>
  );
}
