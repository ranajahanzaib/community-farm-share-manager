"use client";
import { createAuthClient } from "better-auth/react";
import { useState } from "react";
const client = createAuthClient();
export default function Login() {
  const [error, E] = useState("");
  async function login(email: string, password: string) {
    const result = await client.signIn.email({ email, password });
    if (result.error) E(result.error.message ?? "Sign in failed");
    else location.href = "/";
  }
  return (
    <main style={{ maxWidth: 440, margin: "10vh auto", padding: 24 }}>
      <h1>ShareTheShare</h1>
      <p>Sign in to Willow Creek Farm</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          login(String(f.get("email")), String(f.get("password")));
        }}
      >
        <p>
          <label>
            Email <input name="email" type="email" required />
          </label>
        </p>
        <p>
          <label>
            Password <input name="password" type="password" required />
          </label>
        </p>
        <button className="primary">Sign in</button>
      </form>
      <p role="alert">{error}</p>
    </main>
  );
}
