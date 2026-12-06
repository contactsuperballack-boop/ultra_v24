import { UltraSiteShell } from "@/components/layout/UltraSiteShell";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <UltraSiteShell>{children}</UltraSiteShell>;
}
