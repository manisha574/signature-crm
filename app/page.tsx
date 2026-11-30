import DashboardShell from "./components/DashboardShell";
import CommissionCard from "./components/CommissionCard";
import QuickActions from "./components/QuickActions";
import RecentBookings from "./components/RecentBookings";
import RankProgress from "./components/RankProgress";
import StatCard from "./components/StatCard";
import WelcomeBanner from "./components/WelcomeBanner";
import { commissionSummary, dashboardCopy, dashboardStats, quickActions, rankPromotionProgress, recentBookings, userProfile } from "./lib/mock-data";

export default function Home() {
  return (
    <DashboardShell>
      <div className="space-y-5">
        <WelcomeBanner user={userProfile} copy={dashboardCopy.welcome} />
        <section aria-label={dashboardCopy.dashboard.statistics} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {dashboardStats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
        </section>
        <section aria-label={dashboardCopy.dashboard.promotionAndActions} className="grid grid-cols-1 gap-5 lg:grid-cols-[3fr_2fr]">
          <RankProgress progress={rankPromotionProgress} user={userProfile} copy={dashboardCopy.rankProgress} />
          <QuickActions actions={quickActions} user={userProfile} copy={dashboardCopy.quickActions} />
        </section>
        <section aria-label={dashboardCopy.dashboard.bookingsAndCommission} className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[1.7fr_1fr]">
          <RecentBookings bookings={recentBookings} copy={dashboardCopy.bookings} />
          <CommissionCard commission={commissionSummary} copy={dashboardCopy.commission} />
        </section>
      </div>
    </DashboardShell>
  );
}
