import type { Metadata } from "next";
import "./style.css";

export const metadata: Metadata = {
  title: "Ритм дня — личный календарь",
  description: "Календарь, привычки и новости по вашим интересам.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>;
}
