import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { SiteChrome } from "../../components/site-chrome";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { formatPrice } from "../../lib/gem-catalog";
import { INQUIRY_STATUSES, STATUS_LABELS, type InquiryStatus } from "../../lib/owner-auth";

type InquiryRecord = Database["public"]["Tables"]["inquiries"]["Row"];

const PAGE_SIZE = 50;

export const Route = createFileRoute("/_authenticated/inquiries")({
  head: () => ({
    meta: [{ title: "Inquiries — Holly Gems" }, { name: "robots", content: "noindex" }],
  }),
  component: InquiriesPage,
});

async function fetchIsAdmin(userId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw error;
  return data;
}

async function fetchInquiries(limit: number): Promise<{ rows: InquiryRecord[]; total: number }> {
  const { data, error, count } = await supabase
    .from("inquiries")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id")
    .range(0, limit - 1);
  if (error) throw error;
  return { rows: data, total: count ?? data.length };
}

async function updateStatus({ id, status }: { id: string; status: InquiryStatus }): Promise<void> {
  // Selecting the row back proves the update was allowed: a blocked update changes nothing silently.
  const { data, error } = await supabase.from("inquiries").update({ status }).eq("id", id).select("id");
  if (error) throw error;
  if (data.length === 0) throw new Error("This account is not allowed to change inquiries.");
}

function InquiryItem({
  inquiry,
  pending,
  onStatus,
}: {
  inquiry: InquiryRecord;
  pending: boolean;
  onStatus: (status: InquiryStatus) => void;
}) {
  return (
    <li className="admin-item">
      <div className="admin-item-head">
        <h2>
          {inquiry.piece_name} · {formatPrice(inquiry.price)}
        </h2>
        <time dateTime={inquiry.created_at}>{new Date(inquiry.created_at).toLocaleString()}</time>
      </div>
      <dl>
        <dt>From</dt>
        <dd>{inquiry.name}</dd>
        <dt>Phone</dt>
        <dd>
          <a href={`tel:${inquiry.phone.replace(/[^\d+]/g, "")}`}>{inquiry.phone}</a>
        </dd>
        <dt>Ship to</dt>
        <dd>
          {inquiry.street}, {inquiry.city}, {inquiry.region} {inquiry.postal_code}, {inquiry.country}
        </dd>
        {inquiry.message !== "" && (
          <>
            <dt>Message</dt>
            <dd>{inquiry.message}</dd>
          </>
        )}
      </dl>
      <div className="admin-status" role="group" aria-label={`Status for ${inquiry.name}`}>
        {INQUIRY_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            className="pill-link"
            aria-pressed={inquiry.status === status}
            disabled={pending}
            onClick={() => inquiry.status !== status && onStatus(status)}
          >
            {STATUS_LABELS[status]}
          </button>
        ))}
      </div>
    </li>
  );
}

function InquiriesPage() {
  const { userId, userEmail } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [limit, setLimit] = useState(PAGE_SIZE);

  const admin = useQuery({ queryKey: ["is-admin", userId], queryFn: () => fetchIsAdmin(userId) });
  const inquiries = useQuery({
    queryKey: ["inquiries", limit],
    queryFn: () => fetchInquiries(limit),
    enabled: admin.data === true,
    placeholderData: keepPreviousData,
  });
  const status = useMutation({
    mutationFn: updateStatus,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["inquiries"] }),
  });

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  const rows = inquiries.data?.rows ?? [];
  const total = inquiries.data?.total ?? 0;

  return (
    <SiteChrome>
      <div className="page narrow">
        <header className="page-head">
          <h1>Inquiries</h1>
        </header>
        <div className="admin-bar">
          <span>Signed in as {userEmail}</span>
          <button type="button" className="owner-text-button" onClick={() => void signOut()}>
            Sign out
          </button>
        </div>

        {admin.isPending ? (
          <p className="admin-empty">Loading…</p>
        ) : admin.isError ? (
          <p className="admin-empty" role="alert">
            We couldn't check this account. Refresh the page to try again.
          </p>
        ) : !admin.data ? (
          <p className="admin-empty" role="alert">
            This account isn't the owner account, so it can't see inquiries.
          </p>
        ) : inquiries.isPending ? (
          <p className="admin-empty">Loading inquiries…</p>
        ) : inquiries.isError ? (
          <p className="admin-empty" role="alert">
            The inquiries didn't load. Refresh the page to try again.
          </p>
        ) : rows.length === 0 ? (
          <p className="admin-empty">No inquiries yet.</p>
        ) : (
          <>
            {status.isError && (
              <p className="owner-error" role="alert">
                That status change didn't save. Please try again.
              </p>
            )}
            <ul className="admin-list">
              {rows.map((inquiry) => (
                <InquiryItem
                  key={inquiry.id}
                  inquiry={inquiry}
                  pending={status.isPending && status.variables.id === inquiry.id}
                  onStatus={(next) => status.mutate({ id: inquiry.id, status: next })}
                />
              ))}
            </ul>
            {rows.length < total && (
              <div className="admin-more">
                <button
                  type="button"
                  className="pill-link"
                  onClick={() => setLimit((value) => value + PAGE_SIZE)}
                >
                  Show older inquiries ({total - rows.length} more)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </SiteChrome>
  );
}
