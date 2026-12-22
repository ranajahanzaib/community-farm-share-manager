"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { flexRender, tableFeatures, useTable } from "@tanstack/react-table";
import { useState } from "react";
type Listing = {
  id: string;
  produce: string;
  remaining: number;
  location: string;
};
const features = tableFeatures({});
const columns = [
  { accessorKey: "produce", header: "Produce" },
  { accessorKey: "location", header: "Pickup" },
  { accessorKey: "remaining", header: "Available" },
];
export default function Market() {
  const [tableView, V] = useState(false);
  const query = useQuery({
    queryKey: ["market"],
    queryFn: async () => {
      const r = await fetch("/api/market");
      if (!r.ok) throw Error("Sign in to browse your farm’s market.");
      return (await r.json()) as Listing[];
    },
  });
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch("/api/market", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "propose", id }),
      });
      if (!r.ok) throw Error("This offer is unavailable.");
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["market"] }),
  });
  const items = (query.data ?? []).filter((i) => i.remaining > 0);
  const table = useTable({ data: items, columns, features });
  return (
    <section>
      <button className="link" onClick={() => V(!tableView)}>
        {tableView ? "Show cards" : "Show table"}
      </button>
      {query.isPending && <p>Loading offers…</p>}
      {query.error && (
        <p role="alert">
          {query.error.message} <a href="/login">Sign in</a>
        </p>
      )}
      {mutation.isSuccess && <p role="status">Proposal sent.</p>}
      {mutation.error && <p role="alert">{mutation.error.message}</p>}
      {tableView ? (
        <table>
          <thead>
            {table.getHeaderGroups().map((g) => (
              <tr key={g.id}>
                {g.headers.map((h) => (
                  <th key={h.id}>
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
                <th>Action</th>
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((r) => (
              <tr key={r.id}>
                {r.getAllCells().map((c) => (
                  <td key={c.id}>
                    {flexRender(c.column.columnDef.cell, c.getContext())}
                  </td>
                ))}
                <td>
                  <button
                    className="primary"
                    onClick={() => mutation.mutate(r.original.id)}
                  >
                    Propose exchange
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="produceGrid">
          {items.map((i) => (
            <div className="panel" key={i.id}>
              <img
                className="thumb"
                src={i.produce === "Carrots" ? "/carrots.jpg" : "/greens.jpg"}
                alt=""
              />
              <h2>{i.produce}</h2>
              <p>
                {i.location} · {i.remaining} available
              </p>
              <button className="primary" onClick={() => mutation.mutate(i.id)}>
                Propose exchange
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
