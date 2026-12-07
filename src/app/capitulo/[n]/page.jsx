import { App } from '../../../App.jsx';

export function generateStaticParams() {
  return Array.from({ length: 14 }, (_, i) => ({ n: String(i + 1) }));
}
export async function generateMetadata({ params }) {
  const { n } = await params;
  return { title: `Cap. ${n} · DDIA` };
}
export default async function Page({ params }) {
  const { n } = await params;
  return <App ch={Number(n)} />;
}
