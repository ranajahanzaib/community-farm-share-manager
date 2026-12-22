import type { Metadata } from "next";
import Providers from "./providers";
import "./style.css";
export const metadata: Metadata = {
  title: "ShareTheShare · Willow Creek Farm",
  description: "Your CSA household workspace",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
