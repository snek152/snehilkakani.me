import type { Metadata } from "next";
import TerrainPoster from "@/app/lib/components/lab/TerrainPoster";
import { MotionPreferenceProvider } from "@/app/lib/components/shared/MotionPreference";

export const metadata: Metadata = {
  title: "Terrain meta image preview",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TerrainMetaPage() {
  return (
    <MotionPreferenceProvider>
      <TerrainPoster />
    </MotionPreferenceProvider>
  );
}
