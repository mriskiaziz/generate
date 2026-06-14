import "./globals.css";

export const metadata = {
  title: "Portfolio Utility Tools",
  description: "Generate thumbnails, convert files, and edit image backgrounds.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
