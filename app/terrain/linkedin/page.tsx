import type { Metadata } from "next";
import TerrainBanner from "@/app/lib/components/lab/TerrainBanner";
import { MotionPreferenceProvider } from "@/app/lib/components/shared/MotionPreference";

export const metadata: Metadata = {
  title: "Terrain LinkedIn banner preview",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TerrainLinkedInPage() {
  return (
    <MotionPreferenceProvider>
      <TerrainBanner />
    </MotionPreferenceProvider>
  );
}
