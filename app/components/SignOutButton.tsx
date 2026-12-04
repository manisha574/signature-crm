// // "use client";

// // export default function SignOutButton() {
// //   async function signOut() {
// //     try {
// //       await fetch("/api/v1/auth/logout", { method: "POST" });
// //     } finally {
// //       window.location.href = "/login";
// //     }
// //   }
// //   return (
// //     <button type="button" onClick={signOut}>
// //       Sign out
// //     </button>
// //   );
// // }

// "use client";

// import { useRouter } from "next/navigation";
// import { useState } from "react";

// export default function SignOutButton() {
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   async function signOut() {
//     if (loading) return;

//     setLoading(true);
//     setError("");

//     try {
//       const response = await fetch("/api/v1/auth/logout", {
//         method: "POST",
//         credentials: "same-origin",
//       });

//       if (!response.ok) {
//         throw new Error("Unable to log out. Please try again.");
//       }

//       router.replace("/login");
//       router.refresh();
//     } catch (err) {
//       setError(
//         err instanceof Error
//           ? err.message
//           : "Something went wrong while logging out."
//       );
//       setLoading(false);
//     }
//   }

//   return (
//     <div>
//       <button
//         type="button"
//         onClick={signOut}
//         disabled={loading}
//       >
//         {loading ? "Signing out..." : "Sign out"}
//       </button>

//       {error && (
//         <p role="alert" className="text-sm text-red-600">
//           {error}
//         </p>
//       )}
//     </div>
//   );
// }
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "./icons";
import { clearInvitationMemory } from "../lib/invitation-memory";

export default function SignOutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function signOut() {
    if (loading) return;

    setLoading(true);

    try {
      const response = await fetch("/api/v1/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      clearInvitationMemory();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={loading}
      className={`flex ${compact ? "min-h-10 gap-3 px-3 text-sm" : "min-h-12 gap-4 px-3 text-[15px]"} w-full items-center rounded-control text-left text-slate-100 transition-colors hover:bg-white/10 disabled:opacity-60 focus-visible:outline-offset-2`}
    >
      <Icon name="logout" className={compact ? "h-5 w-5 shrink-0" : "h-6 w-6 shrink-0"} />
      <span>{loading ? "Logging out..." : "Log out"}</span>
    </button>
  );
}
