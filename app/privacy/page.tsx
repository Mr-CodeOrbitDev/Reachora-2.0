import Legal from "@/components/Legal";
export const metadata = { title: "Privacy Policy | Reachora" };
export default function Privacy() {
  return (
    <Legal title="Privacy Policy">
      <p>Last updated: December 2026. Reachora is a tool that helps you manage your own Facebook ads. This policy explains what we use and what we do not.</p>
      <h2 className="pt-2 text-lg font-semibold text-slate-900">What we access</h2>
      <p>When you press &quot;Connect with Meta&quot; and approve the permissions, Reachora can read and manage the ad accounts, campaigns, ads and Facebook pages that you choose to give access to. We use this only to show your campaigns, budgets and results, and to create or change ads when you ask us to.</p>
      <h2 className="pt-2 text-lg font-semibold text-slate-900">What we store</h2>
      <p>Your Facebook access token is kept in a secure, HTTP-only cookie in your own browser or app. Reachora does not keep a separate database of your personal data, and your ad data is loaded live from Meta each time. A few display settings (language, selected ad account, exchange rate) are stored on your device only.</p>
      <h2 className="pt-2 text-lg font-semibold text-slate-900">What we do not do</h2>
      <p>We do not sell your data, share it with advertisers or use it for anything other than running the features you see in the app.</p>
      <h2 className="pt-2 text-lg font-semibold text-slate-900">Your choices</h2>
      <p>You can log out at any time, which removes the cookie from your device. You can also remove Reachora from your Facebook account under Settings &amp; privacy &gt; Settings &gt; Business integrations. To learn how to delete your data, see the <a className="text-azure underline" href="/data-deletion">data deletion page</a>.</p>
      <h2 className="pt-2 text-lg font-semibold text-slate-900">Contact</h2>
      <p>Questions about this policy: <a className="text-azure underline" href="mailto:mr.codeorbit.dev@gmail.com">mr.codeorbit.dev@gmail.com</a></p>
    </Legal>
  );
}
