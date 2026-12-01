import { useAuth } from "../../context/AuthContext";
import { useSupabaseTable } from "../../hooks/useSupabaseTable";
import { roleLabel } from "../../utils/roles";
import ErrorBanner from "../../components/ui/ErrorBanner";
import {
  OfficialDashboardHero,
  DashboardMetricCard,
  DashboardQuickAction,
  DashboardSectionHeading,
  DashboardOutlookPanel,
} from "../../components/layout/OfficialDashboardShell";
import {
  forecastAnnualSpend,
  sumAmounts,
  sumActiveAmounts,
} from "../../lib/financial";
import {
  BarChart3,
  Bot,
  FolderKanban,
  Landmark,
  MessageSquare,
  PieChart,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  }).format(Number(value || 0));

const quickActions = [
  {
    to: "reports",
    label: "Reports & analytics",
    description: "Review and export barangay performance.",
    icon: BarChart3,
  },
  {
    to: "ai-assistant",
    label: "AI assistant",
    description: "Get help preparing plans and documents.",
    icon: Bot,
  },
  {
    to: "funds",
    label: "Record fund source",
    description: "Track grants, allotments, and donations.",
    icon: Landmark,
  },
  {
    to: "officials",
    label: "Officials & handover",
    description: "Manage officials and transition records.",
    icon: Users,
  },
];

export default function Dashboard() {
  const { profile } = useAuth();
  const { rows: allocations, error: e1 } = useSupabaseTable(
    "budget_allocations",
    profile?.barangay_id,
  );
  const { rows: funds, error: e7 } = useSupabaseTable(
    "fund_sources",
    profile?.barangay_id,
  );
  const { rows: expenses, error: e2 } = useSupabaseTable(
    "expenses",
    profile?.barangay_id,
  );
  const { rows: programs, error: e3 } = useSupabaseTable(
    "programs",
    profile?.barangay_id,
  );
  const { rows: feedback, error: e4 } = useSupabaseTable(
    "feedback",
    profile?.barangay_id,
  );
  const totalBudget = sumAmounts(allocations);
  const totalFunds = sumAmounts(funds);
  const totalSpent = sumActiveAmounts(expenses);
  const ongoingPrograms = programs.filter((p) => p.status === "ongoing").length;
  const newFeedback = feedback.filter((f) => f.status === "new").length;
  const currentDate = new Date();
  const currentYear = String(currentDate.getFullYear());
  const yearBudget = sumAmounts(
    allocations.filter((row) => String(row.fiscal_year) === currentYear),
  );
  const yearSpend = sumActiveAmounts(
    expenses.filter((row) => row.date_incurred?.startsWith(currentYear)),
  );
  const yearForecast = forecastAnnualSpend(yearSpend, currentDate.getMonth() + 1);
  const forecastOverBudget = yearBudget > 0 && yearForecast > yearBudget;
  const highUtilization = yearBudget > 0 && yearSpend / yearBudget >= 0.85;
  const spendPercentage =
    totalBudget > 0
      ? Math.min(100, Math.round((totalSpent / totalBudget) * 100))
      : 0;
  const logoUrl = profile?.barangays?.logo_url;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <OfficialDashboardHero
        portalLabel="Barangay management"
        role={roleLabel(profile?.role)}
        fullName={profile?.full_name}
        barangayName={profile?.barangays?.name}
        date={currentDate.toLocaleDateString("en-PH", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
        logoUrl={logoUrl}
        actionTo="reports"
        actionLabel="View reports"
      />

      <ErrorBanner message={e1 || e2 || e3 || e4 || e7} />

      <section aria-label="Barangay overview">
        <DashboardSectionHeading
          title="At a glance"
          description="Key figures across your barangay operations"
          trailing="Live records"
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          <DashboardMetricCard
            to="funds"
            label="Funds sourced"
            value={formatCurrency(totalFunds)}
            detail={`${funds.length} recorded sources`}
            icon={Landmark}
            tone="bg-violet-50 text-violet-700"
          />
          <DashboardMetricCard
            to="budget"
            label="Total allocated"
            value={formatCurrency(totalBudget)}
            detail={`${allocations.length} allocation records`}
            icon={PieChart}
            tone="bg-blue-50 text-blue-700"
          />
          <DashboardMetricCard
            to="expenses"
            label="Total spent"
            value={formatCurrency(totalSpent)}
            detail={`${spendPercentage}% of total budget`}
            icon={Receipt}
            tone="bg-amber-50 text-amber-700"
            progress={spendPercentage}
          />
          <DashboardMetricCard
            to="programs"
            label="Ongoing programs"
            value={ongoingPrograms}
            detail={`${programs.length} projects in total`}
            icon={FolderKanban}
            tone="bg-emerald-50 text-emerald-700"
          />
          <DashboardMetricCard
            to="feedback"
            label="New feedback"
            value={newFeedback}
            detail={`${feedback.length} resident responses`}
            icon={MessageSquare}
            tone="bg-rose-50 text-rose-700"
          />
        </div>
      </section>

      <section aria-label="Barangay financial outlook" className="space-y-3">
        <DashboardSectionHeading
          title="Financial overview"
          description="Monitor this year's spending against the approved allocation"
        />
        {yearBudget > 0 ? (
          <DashboardOutlookPanel
            eyebrow="Financial health"
            title={`${currentYear} budget outlook`}
            icon={TrendingUp}
            status={
              forecastOverBudget
                ? "Needs attention"
                : highUtilization
                  ? "High utilization"
                  : "On track"
            }
            statusTone={forecastOverBudget ? "rose" : highUtilization ? "amber" : "emerald"}
            stats={[
              { label: "Spent to date", value: formatCurrency(yearSpend) },
              {
                label: "Projected year-end spend",
                value: formatCurrency(yearForecast),
                valueTone: forecastOverBudget ? "text-rose-700" : "text-civic-navy",
              },
            ]}
            description={
              <>
                {forecastOverBudget
                  ? "At the current spending pace, expenses may exceed this year's allocation."
                  : highUtilization
                    ? "More than 85% of this year's allocation has been spent."
                    : "Current spending is within the annual allocation."}{" "}
                Forecast annualizes spending across elapsed months.
              </>
            }
            descriptionTone={forecastOverBudget || highUtilization ? "text-amber-800" : "text-slate-500"}
          />
        ) : (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-sm text-slate-500 shadow-sm sm:p-6">
            No {currentYear} allocation is recorded for this forecast.
          </div>
        )}
      </section>

      <section>
        <DashboardSectionHeading
          title="Quick actions"
          description="Common tools to keep your barangay moving"
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => (
            <DashboardQuickAction key={action.to} {...action} />
          ))}
        </div>
      </section>
    </div>
  );
}
