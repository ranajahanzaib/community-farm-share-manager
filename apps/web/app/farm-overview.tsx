"use client";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
type Report = {
  distribution: { location: string; subscriptions: number }[];
  pending: number;
  upcoming: number;
  draft: number;
};
export default function FarmOverview({
  navigate,
}: {
  navigate: (page: string) => void;
}) {
  const q = useQuery({
    queryKey: ["reports"],
    queryFn: async () => {
      const r = await fetch("/api/reports");
      if (!r.ok) throw Error("Reports unavailable");
      return (await r.json()) as Report;
    },
  });
  if (q.isPending) return <p>Loading farm operations…</p>;
  if (q.error) return <p role="alert">{q.error.message}</p>;
  const d = q.data;
  return (
    <>
      <div className="eyebrow">FARM ADMINISTRATION</div>
      <h1>Farm operations</h1>
      <p className="sub">Willow Creek pickup planning and approvals.</p>
      <div className="produceGrid">
        {[
          ["Pending pause requests", d.pending, "Holiday Pauses"],
          ["Upcoming pickup events", d.upcoming, "Pickup Management"],
          ["Draft boxes", d.draft, "Weekly Boxes"],
        ].map(([label, n, target]) => (
          <button
            className="panel"
            key={label}
            onClick={() => navigate(String(target))}
          >
            <small>{label}</small>
            <h2>{n}</h2>
          </button>
        ))}
      </div>
      <section className="panel" style={{ marginTop: 20 }}>
        <h2>Subscriptions by pickup location</h2>
        <div style={{ height: 240 }} aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d.distribution}>
              <XAxis dataKey="location" stroke="currentColor" />
              <YAxis allowDecimals={false} stroke="currentColor" />
              <Tooltip />
              <Bar
                dataKey="subscriptions"
                fill="#a6c96a"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <table>
          <caption>Subscription counts by location</caption>
          <thead>
            <tr>
              <th>Location</th>
              <th>Subscriptions</th>
            </tr>
          </thead>
          <tbody>
            {d.distribution.map((x) => (
              <tr key={x.location}>
                <td>{x.location}</td>
                <td>{x.subscriptions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
