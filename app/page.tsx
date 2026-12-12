
// // import { Suspense } from "react";
// // import { connection } from "next/server";
// // import { redirect } from "next/navigation";
// // import DashboardPage from "./components/DashboardPage";
// // import DashboardShell from "./components/DashboardShell";
// // import SignOutButton from "./components/SignOutButton";
// // import { dashboards } from "./lib/dashboards";
// // import { pickDashboard } from "./lib/dashboard-access";
// // import { resolveIdentity } from "@/src/lib/auth/identity";

// // async function Dashboard() {
// //   await connection(); // request time: reading the session is allowed here
// //   const identity = await resolveIdentity();

// //   if (!identity) redirect("/login");

// //   const key = pickDashboard(identity);

// //   if (!key) {
// //     return (
// //       <main style={{ padding: 32, maxWidth: 560 }}>
// //         <h1>No access for this account</h1>
// //         <p>This account can&apos;t open a dashboard yet. Please contact the office.</p>
// //         {process.env.NODE_ENV !== "production" && (
// //           <pre>
// //             {JSON.stringify(
// //               {
// //                 account_type: identity.account_type,
// //                 office_role: identity.office_role,
// //                 associate_rank: identity.associate_rank,
// //                 account_status: identity.account_status,
// //               },
// //               null,
// //               2,
// //             )}
// //           </pre>
// //         )}
// //         <SignOutButton />
// //       </main>
// //     );
// //   }

// //   const config = dashboards[key];
// //   return (
// //     <DashboardShell config={config}>
// //       <DashboardPage config={config} />
// //     </DashboardShell>
// //   );
// // }

// // export default function Home() {
// //   return (
// //     <Suspense fallback={null}>
// //       <Dashboard />
// //     </Suspense>
// //   );
// // }

// import { connection } from "next/server";
// import { redirect } from "next/navigation";

// import DashboardPage from "./components/DashboardPage";
// import DashboardShell from "./components/DashboardShell";
// import { dashboards } from "./lib/dashboards";
// import { resolveIdentity } from "@/src/lib/auth/identity";

// export default async function Home() {
//   // Wait until request time before reading authentication cookies.
//   await connection();

//   const identity = await resolveIdentity();

//   console.log("home identity:", {
//     found: Boolean(identity),
//     type: identity?.account_type,
//     office_role: identity?.office_role,
//     rank: identity?.associate_rank,
//     status: identity?.account_status,
//   });

//   if (!identity) {
//     redirect("/login");
//   }

//   if (!["ACTIVE", "RESTRICTED"].includes(identity.account_status)) {
//     redirect("/login");
//   }

//   let role: keyof typeof dashboards;

//   if (identity.account_type === "OFFICE") {
//     switch (identity.office_role) {
//       case "SUPER_ADMIN":
//         role = "super-admin";
//         break;

//       case "ADMIN":
//         role = "admin";
//         break;

//       case "IN_OFFICE_ASSOCIATE":
//         role = "in-office";
//         break;

//       default:
//         redirect("/login");
//     }
//   } else if (identity.account_type === "ASSOCIATE") {
//     switch (identity.associate_rank) {
//       case "PA":
//         role = "pa";
//         break;

//       case "SPA":
//         role = "spa";
//         break;

//       case "TM":
//         role = "tm";
//         break;

//       default:
//         redirect("/login");
//     }
//   } else if (identity.account_type === "CUSTOMER") {
//     role = "customer";
//   } else {
//     redirect("/login");
//   }

//   const config = dashboards[role];

//   return (
//     <DashboardShell config={config}>
//       <DashboardPage config={config} />
//     </DashboardShell>
//   );
// }

import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import DashboardPage from "./components/DashboardPage";
import DashboardShell from "./components/DashboardShell";
import AssociateDashboardUnderDevelopment from "./components/AssociateDashboardUnderDevelopment";
import InOfficeAssociateDashboardUnderDevelopment from "./components/InOfficeAssociateDashboardUnderDevelopment";
import PADashboard from "./components/pa/PADashboard";
import { dashboards } from "./lib/dashboards";
import { dashboardForIdentity, isAssociateDashboardUnderDevelopment, isInOfficeAssociateDashboardUnderDevelopment, isPendingAssociate, joiningLinkSponsorForIdentity, pickDashboard } from "./lib/dashboard-access";
import { resolveIdentity } from "@/src/lib/auth/identity";

async function Dashboard() {
  await connection();

  const identity = await resolveIdentity();

  if (!identity) {
    redirect("/login");
  }

  if (isInOfficeAssociateDashboardUnderDevelopment(identity)) {
    return (
      <InOfficeAssociateDashboardUnderDevelopment
        name={identity.display_name?.trim() || "In-Office Associate"}
        accountStatus={identity.account_status}
      />
    );
  }

  if (isAssociateDashboardUnderDevelopment(identity)) {
    return (
      <AssociateDashboardUnderDevelopment
        name={identity.display_name?.trim() || "Associate"}
        rank={identity.associate_rank!}
        accountStatus={identity.account_status}
      />
    );
  }

  const role = pickDashboard(identity);
  if (!role) redirect("/login");

  const config = dashboardForIdentity(dashboards[role], identity);
  const joiningLinkSponsor = joiningLinkSponsorForIdentity(identity);

  return (
    <DashboardShell config={config}>
      {role === "pa" && !isPendingAssociate(identity)
        ? <PADashboard config={config} />
        : <DashboardPage config={config} joiningLinkSponsor={joiningLinkSponsor} />}
    </DashboardShell>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="p-8">Loading dashboard...</div>}>
      <Dashboard />
    </Suspense>
  );
}
