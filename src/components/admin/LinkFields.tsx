import type { AdminLink } from "@/lib/admin-data";

// Shared fields for creating and editing a restaurant-food link.
export function LinkFields({ link }: { link?: AdminLink }) {
  return (
    <>
      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={link?.status ?? "verified"}>
          <option value="verified">Verified: confirmed it serves this dish</option>
          <option value="unverified">Unverified: may serve, not confirmed</option>
          <option value="rejected">Rejected: does not serve this dish</option>
          <option value="expired">Expired: needs recheck</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="evidenceSource">Evidence source</label>
        <input
          id="evidenceSource"
          name="evidenceSource"
          type="text"
          maxLength={500}
          defaultValue={link?.evidenceSource ?? ""}
          placeholder="e.g. Visited 2026-12-10; photo of menu; restaurant's own website"
        />
        <div className="hint">Required for verified links.</div>
      </div>
      {link && (
        <div className="field">
          <label style={{ fontWeight: 400, display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input type="checkbox" name="markChecked" /> I rechecked this today (updates “last checked”)
          </label>
          <div className="hint">Saving as Verified always counts as a check.</div>
        </div>
      )}
      <fieldset className="field" style={{ border: "1px solid var(--border)", borderRadius: 12, padding: "0.75rem 1rem" }}>
        <legend className="small" style={{ fontWeight: 600 }}>
          Dish price (optional)
        </legend>
        <div className="controls-row">
          <div className="control">
            <label htmlFor="priceAmount">Price (VND)</label>
            <input
              id="priceAmount"
              name="priceAmount"
              type="text"
              inputMode="numeric"
              defaultValue={link?.priceAmount ?? ""}
              placeholder="e.g. 50000"
            />
          </div>
          <div className="control">
            <label htmlFor="priceVerification">Price is</label>
            <select id="priceVerification" name="priceVerification" defaultValue={link?.priceVerification ?? ""}>
              <option value="">—</option>
              <option value="verified">Verified (from menu or receipt)</option>
              <option value="estimated">Estimated</option>
            </select>
          </div>
        </div>
        <div className="field" style={{ marginTop: "0.75rem", marginBottom: 0 }}>
          <label htmlFor="priceSource">Price source</label>
          <input id="priceSource" name="priceSource" type="text" maxLength={500} defaultValue={link?.priceSource ?? ""} />
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" name="notes" maxLength={1000} defaultValue={link?.notes ?? ""} />
      </div>
    </>
  );
}
