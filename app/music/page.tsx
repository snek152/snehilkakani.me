import { catalog } from "@/app/lib/data/beats";
import { MusicPlayerProvider } from "@/app/lib/components/music/MusicPlayerProvider";
import MusicFinder from "@/app/lib/components/music/MusicFinder";

export default function MusicRoute() {
  return (
    <MusicPlayerProvider tracks={catalog}>
      <MusicFinder />
    </MusicPlayerProvider>
  );
}
