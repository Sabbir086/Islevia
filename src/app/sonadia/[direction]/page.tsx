import { redirect } from "next/navigation";

export function generateStaticParams() {
  return [
    { direction: "north" },
    { direction: "south" },
    { direction: "east" },
    { direction: "west" },
  ];
}

export default function LegacySonadiaDirectionPage() {
  redirect("/islands");
}
