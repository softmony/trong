"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button, DataTable, Field, Notice, Page, Panel, fieldClass } from "ui";
import { getJSON, postJSON } from "../api";

type UserRow = {
  id: number;
  name: string;
  email: string;
};

export default function ConsoleUsers() {
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  function load() {
    getJSON<{ users: UserRow[] }>("/api/console/users")
      .then((data) => {
        setUsers(data.users);
        setError(null);
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "unavailable"),
      );
  }

  useEffect(() => {
    load();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await postJSON("/api/console/users", { name, email, password });
      setName("");
      setEmail("");
      setPassword("");
      load();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <Panel onSubmit={onSubmit}>
        <p className="text-sm font-medium text-zinc-300">Add new</p>
        <Field label="Name">
          <input
            className={fieldClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
        </Field>
        <Field label="Email">
          <input
            className={fieldClass}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </Field>
        <Field label="Password">
          <input
            className={fieldClass}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </Field>
        {formError !== null ? <Notice tone="error">{formError}</Notice> : null}
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Add user"}
        </Button>
      </Panel>

      {error !== null ? (
        <Notice tone="error" className="mt-6">
          {error}
        </Notice>
      ) : users === null ? (
        <Notice className="mt-6">Loading…</Notice>
      ) : users.length === 0 ? (
        <Notice className="mt-6">No users yet.</Notice>
      ) : (
        <DataTable
          className="mt-8 w-full max-w-2xl text-left text-sm"
          rows={users}
          rowKey={(u) => u.id}
          columns={[
            { header: "ID", cellClassName: "py-2 font-mono", cell: (u) => u.id },
            { header: "Name", cell: (u) => u.name },
            {
              header: "Email",
              cellClassName: "py-2 font-mono text-zinc-400",
              cell: (u) => u.email,
            },
          ]}
        />
      )}
    </Page>
  );
}
