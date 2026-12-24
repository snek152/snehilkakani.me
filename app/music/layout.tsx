import { routeMetadata } from "@/app/lib/metadata";

export const metadata = routeMetadata({
  title: "Music",
  description:
    "Listen to original hip-hop beats by Snehil Kakani, and explore his released collaborations and sound work for live theatre.",
  path: "/music",
});

export default function MusicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
