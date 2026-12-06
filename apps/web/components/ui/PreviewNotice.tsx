import { Info } from "lucide-react";

export function PreviewNotice({ children }: { children: React.ReactNode }) {
  return <div className="ultra-preview-note flex items-start gap-2.5"><Info size={16} className="mt-0.5 shrink-0" /><div>{children}</div></div>;
}
