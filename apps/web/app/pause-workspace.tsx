"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
type Pause = { id: string; pickupId: string; handling: string; status: string };
export default function PauseWorkspace() {
  const client = useQueryClient();
  const q = useQuery({
    queryKey: ["pauses"],
    queryFn: async () => {
      const r = await fetch("/api/pauses");
      if (!r.ok) throw Error("Sign in to view requests");
      return (await r.json()) as Pause[];
    },
  });
  const decide = useMutation({
    mutationFn: async (v: { id: string; approve: boolean }) => {
      const r = await fetch("/api/pauses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      if (!r.ok) throw Error("Unable to update request");
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["pauses"] }),
  });
  return (
    <section className="panel">
      <h2>Pause requests</h2>
      {q.isPending && <p>Loading…</p>}
      {q.error && <p role="alert">{q.error.message}</p>}
      {q.data?.length === 0 && <p>No requests yet.</p>}
      {q.data?.map((p) => (
        <div key={p.id} className="row">
          <div>
            <b>{p.pickupId}</b>
            <small>
              {p.handling} · {p.status}
            </small>
          </div>
          {p.status === "pending" && (
            <>
              <button
                className="primary"
                onClick={() => decide.mutate({ id: p.id, approve: true })}
              >
                Approve
              </button>
              <button
                className="link"
                onClick={() => decide.mutate({ id: p.id, approve: false })}
              >
                Decline
              </button>
            </>
          )}
        </div>
      ))}
      {decide.error && <p role="alert">{decide.error.message}</p>}
    </section>
  );
}
