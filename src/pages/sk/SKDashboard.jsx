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
  Bot,
  FolderKanban,
  Landmark,
  MessageSquare,
  PieChart,
  Receipt,
  Settings,
  Users,
  BarChart3,
  TrendingUp,
} from "lucide-react";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  }).format(Number(value || 0));

const sumAmounts = (rows) =>
  rows.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);

const quickActions = [
  {
    to: "reports",
    label: "SK reports & analytics",
    description: "Review youth spending, funds, and export DILG reports.",
    icon: BarChart3,
    tone: "bg-indigo-50 text-indigo-700",
  },
  {
    to: "budget",
    label: "SK budget allocation",
    description: "Plan and manage youth budget allocations.",
    icon: PieChart,
    tone: "bg-blue-50 text-blue-700",
  },
  {
    to: "expenses",
    label: "SK expenses",
    description: "Record spending and keep receipts organized.",
    icon: Receipt,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    to: "programs",
    label: "Programs & projects",
    description: "Manage youth programs and project budgets.",
    icon: FolderKanban,
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    to: "funds",
    label: "Fund sources",
    description: "Track grants, allotments, and donations.",
    icon: Landmark,
    tone: "bg-violet-50 text-violet-700",
  },
  {
    to: "feedback",
    label: "Community feedback",
    description: "Review concerns and ideas from young residents.",
    icon: MessageSquare,
    tone: "bg-rose-50 text-rose-700",
  },
  {
    to: "kk-monitoring",
    label: "KK youth monitoring",
    description: "Manage youth profiles and participation records.",
    icon: Users,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    to: "ai-assistant",
    label: "SK AI assistant",
    description: "Get help drafting resolutions and proposals.",
    icon: Bot,
    tone: "bg-cyan-50 text-cyan-700",
  },
  {
    to: "settings",
    label: "SK profile & settings",
    description: "Update the SK logo and profile details.",
    icon: Settings,
    tone: "bg-slate-100 text-slate-700",
  },
];

export default function SKDashboard() {
  const { profile } = useAuth();
  const { rows: budget, loading: budgetLoading, error: e1, refetch: refetchBudget } = useSupabaseTable(
    "sk_budget",
    profile?.barangay_id,
  );
  const { rows: funds, loading: fundsLoading, error: e2, refetch: refetchFunds } = useSupabaseTable(
    "sk_fund_sources",
    profile?.barangay_id,
  );
  const { rows: programs, loading: programsLoading, error: e3, refetch: refetchPrograms } = useSupabaseTable(
    "sk_programs",
    profile?.barangay_id,
  );
  const { rows: kk, loading: kkLoading, error: e4, refetch: refetchKK } = useSupabaseTable(
    "kk_monitoring",
    profile?.barangay_id,
  );

  const dashboardLoading = budgetLoading || fundsLoading || programsLoading || kkLoading;
  const totalBudget = sumAmounts(budget);
  const totalFunds = sumAmounts(funds);
  const unallocatedFunds = totalFunds - totalBudget;
  const activeKK = kk.filter(
    (member) =>
      member.participation_status === "active" &&
      member.profile_status === "verified",
  ).length;
  const activePrograms = programs.filter(
    (program) => program.status === "ongoing",
  ).length;
  const currentDate = new Date();
  const logoUrl = profile?.barangays?.sk_logo_url || profile?.barangays?.logo_url;
  const refreshDashboard = () => {
    Promise.all([
      refetchBudget(),
      refetchFunds(),
      refetchPrograms(),
      refetchKK(),
    ]);
  };
  const dashboardError = e1 || e2 || e3 || e4;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <OfficialDashboardHero
        portalLabel="Sangguniang Kabataan"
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
        logoLabel={`${profile?.barangays?.name || "Barangay"} SK logo`}
        actionTo="programs"
        actionLabel="View programs"
      />

      <ErrorBanner message={dashboardError} onRetry={refreshDashboard} />

      <section aria-label="SK overview">
        <DashboardSectionHeading
          title="At a glance"
          description="A snapshot of your SK programs, funds, and community"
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
            loading={fundsLoading}
          />
          <DashboardMetricCard
            to="budget"
            label="SK budget allocated"
            value={formatCurrency(totalBudget)}
            detail={`${budget.length} allocation records`}
            icon={PieChart}
            tone="bg-blue-50 text-blue-700"
            loading={budgetLoading}
          />
          <DashboardMetricCard
            to="programs"
            label="Ongoing programs"
            value={activePrograms}
            detail={`${programs.length} projects in total`}
            icon={FolderKanban}
            tone="bg-emerald-50 text-emerald-700"
            loading={programsLoading}
          />
          <DashboardMetricCard
            to="kk-monitoring"
            label="Active KK members"
            value={activeKK}
            detail={`${kk.length} youth profiles`}
            icon={Users}
            tone="bg-amber-50 text-amber-700"
            loading={kkLoading}
          />
          <DashboardMetricCard
            to="budget"
            label="Unallocated funds"
            value={formatCurrency(unallocatedFunds)}
            detail="Sourced funds less allocations"
            icon={Landmark}
            tone="bg-emerald-50 text-emerald-700"
            loading={budgetLoading || fundsLoading}
          />
        </div>
      </section>

      <section aria-label="SK financial overview" className="space-y-3">
        <DashboardSectionHeading
          title="Financial overview"
          description="Track SK allocations against sourced funds"
        />
        <DashboardOutlookPanel
          eyebrow="SK financial health"
          title="Funding overview"
          icon={TrendingUp}
          status={unallocatedFunds < 0 ? "Needs attention" : "On track"}
          statusTone={unallocatedFunds < 0 ? "amber" : "emerald"}
          stats={[
            { label: "Total funds sourced", value: formatCurrency(totalFunds) },
            {
              label: "Unallocated funds",
              value: formatCurrency(unallocatedFunds),
              valueTone: unallocatedFunds < 0 ? "text-rose-700" : "text-civic-navy",
            },
          ]}
          description={
            unallocatedFunds < 0
              ? "SK allocations currently exceed the recorded fund sources. Review the budget and funding records."
              : "SK allocations are within recorded fund sources."
          }
          descriptionTone={unallocatedFunds < 0 ? "text-amber-800" : "text-slate-500"}
        />
      </section>

      <section>
        <DashboardSectionHeading
          title="Quick actions"
          description="Jump into the tools you use to serve your community"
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
