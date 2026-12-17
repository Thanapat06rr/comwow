import "./style.css";
export const metadata = { title: "Vista Health | ภาพรวมสุขภาพ" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
