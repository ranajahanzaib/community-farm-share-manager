"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
type Box = {
  id: string;
  pickupId: string;
  title: string;
  status: string;
  startsAt: string;
  locationId: string;
};
export default function HarvestWorkspace({
  admin = false,
  calendar = false,
}: {
  admin?: boolean;
  calendar?: boolean;
}) {
  const [message, M] = useState(""),
    [selected, S] = useState(""),
    [editing, E] = useState(false),
    [draft, F] = useState<
      { name: string; quantity: string; unit: string; category: string }[]
    >([]);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["harvest"],
    queryFn: async () => {
      const r = await fetch("/api/harvest");
      if (!r.ok) throw Error("Sign in to access harvest records.");
      return (await r.json()) as Box[];
    },
  });
  const details = useQuery({
    queryKey: ["box", selected],
    enabled: !!selected,
    queryFn: async () => {
      const r = await fetch("/api/harvest?id=" + encodeURIComponent(selected));
      if (!r.ok) throw Error("Box unavailable");
      return (await r.json()) as {
        id: string;
        name: string;
        quantity: string;
        unit: string;
        confirmed: boolean;
        category: string;
      }[];
    },
  });
  const save = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/harvest", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected, items: draft }),
      });
      if (!r.ok) throw Error("Unable to save draft");
    },
    onSuccess: () => {
      E(false);
      M("Draft saved.");
      client.invalidateQueries({ queryKey: ["box", selected] });
    },
    onError: (e) => M(e.message),
  });
  const action = useMutation({
    mutationFn: async ({ path, body }: { path: string; body: object }) => {
      const r = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        const e = await r.json();
        throw Error(e.error ?? "Request failed");
      }
    },
    onSuccess: () => {
      M("Changes saved.");
      client.invalidateQueries({ queryKey: ["harvest"] });
    },
    onError: (e) => M(e.message),
  });
  return (
    <section className="panel">
      {query.isPending && <p>Loading harvest…</p>}
      {query.error && (
        <p role="alert">
          {query.error.message} <a href="/login">Sign in</a>
        </p>
      )}
      {(query.data ?? []).map((b) => (
        <div className="row" key={b.id}>
          <div>
            <b>{b.title}</b>
            <small>
              {new Date(b.startsAt).toLocaleDateString()} · {b.status}
            </small>
          </div>
          <button
            className="link"
            onClick={() => {
              E(false);
              S(selected === b.id ? "" : b.id);
            }}
          >
            Details
          </button>
          {admin && b.status === "draft" && (
            <button
              className="primary"
              onClick={() =>
                action.mutate({ path: "/api/harvest", body: { id: b.id } })
              }
            >
              Publish
            </button>
          )}
          {calendar && (
            <select
              aria-label={"Request pause for " + b.title}
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  action.mutate({
                    path: "/api/pauses",
                    body: { pickupId: b.pickupId, handling: e.target.value },
                  });
                  e.target.value = "";
                }
              }}
            >
              <option value="">Pause pickup</option>
              <option value="skip">Skip</option>
              <option value="donate">Donate</option>
            </select>
          )}
        </div>
      ))}
      {selected && (
        <div>
          <h2>Box contents</h2>
          {details.isPending && <p>Loading…</p>}
          {details.error && <p role="alert">{details.error.message}</p>}
          {admin &&
            query.data?.find((b) => b.id === selected)?.status === "draft" &&
            !editing && (
              <button
                className="link"
                onClick={() => {
                  F((details.data ?? []).map((i) => ({ ...i })));
                  E(true);
                }}
              >
                Edit draft
              </button>
            )}
          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save.mutate();
              }}
            >
              {draft.map((item, index) => (
                <div className="row" key={index}>
                  {(["name", "quantity", "unit", "category"] as const).map(
                    (key) => (
                      <label key={key}>
                        {key}
                        <input
                          required
                          value={item[key]}
                          onChange={(e) =>
                            F(
                              draft.map((v, n) =>
                                n === index
                                  ? { ...v, [key]: e.target.value }
                                  : v,
                              ),
                            )
                          }
                        />
                      </label>
                    ),
                  )}
                  <button
                    type="button"
                    onClick={() => F(draft.filter((_, n) => n !== index))}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="link"
                onClick={() =>
                  F([
                    ...draft,
                    {
                      name: "",
                      quantity: "1",
                      unit: "bunch",
                      category: "Greens",
                    },
                  ])
                }
              >
                Add produce
              </button>
              <button className="primary">Save draft</button>
              <button type="button" onClick={() => E(false)}>
                Cancel
              </button>
            </form>
          ) : (
            details.data?.map((i) => (
              <p key={i.id}>
                {i.name} · {i.quantity} {i.unit} ·{" "}
                {i.confirmed ? "Confirmed" : "Expected"}
              </p>
            ))
          )}
        </div>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
