import { getSettings } from "@/lib/data";
import SizeChart, { HowToMeasure } from "@/components/SizeChart";

export const metadata = { title: "Size guide" };

export default async function SizeGuidePage() {
  const settings = await getSettings();
  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Size guide</h1>
        <p>Measurements in inches</p>
      </header>
      <div className="prose">
        <SizeChart />
        <h2>How to measure</h2>
        <HowToMeasure />
        {settings.size_chart_url && <img className="size-chart-img" src={settings.size_chart_url} alt="Size chart" width="1000" height="515" loading="lazy" decoding="async" />}
      </div>
    </div>
  );
}
