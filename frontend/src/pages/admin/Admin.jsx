import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import SchemesTab from "./SchemesTab.jsx";
import { StatsTab, CategoriesTab, UsersTab, FeedbackTab } from "./OtherTabs.jsx";

const tabs = [["stats", "Overview", StatsTab], ["schemes", "Schemes", SchemesTab], ["categories", "Categories", CategoriesTab], ["users", "Users", UsersTab], ["feedback", "Feedback", FeedbackTab]];

// The admin area is in English only. The backend checks the admin role on every call.
export default function Admin() {
  const { user } = useAuth();
  const [tab, setTab] = useState("stats");
  useEffect(() => { document.title = "Admin | Jagriti"; }, []);
  const Current = tabs.find((t) => t[0] === tab)[2];
  return (
    <section className="container-x py-10">
      <h1 className="text-3xl sm:text-4xl">Admin panel</h1>
      <p className="mt-1 text-ink/70">Signed in as {user.email}</p>
      <div className="mt-6 flex gap-2 overflow-x-auto" role="tablist">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`whitespace-nowrap rounded-full px-4 py-2 font-semibold ${tab === k ? "bg-forest text-white" : "border border-forest/25 text-forest hover:bg-forest/5"}`}>{label}</button>
        ))}
      </div>
      <div className="mt-6"><Current key={tab} /></div>
    </section>
  );
}
