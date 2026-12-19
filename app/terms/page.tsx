import Legal from "@/components/Legal";
export const metadata = { title: "Terms of Service | Reachora" };
export default function Terms() {
  return (
    <Legal title="Terms of Service">
      <p>Last updated: December 2026. By using Reachora you agree to these terms.</p>
      <p>Reachora lets you manage your own Facebook ads through the Meta Marketing API. You must have the right to use the ad accounts and pages you connect, and you must follow Meta&apos;s Terms and Advertising Policies.</p>
      <p>You are responsible for the campaigns, budgets and content you create. Money spent on ads is charged by Meta to your ad account, not by Reachora. Budget and result figures shown in the app come from Meta and are provided for convenience; the figures in your Meta Ads Manager are the official ones.</p>
      <p>The service is provided as is, without any guarantee of availability or results. We may change or stop the service at any time. You can stop using it whenever you like by logging out and removing the app from your Facebook account.</p>
      <p>Contact: <a className="text-azure underline" href="mailto:mr.codeorbit.dev@gmail.com">mr.codeorbit.dev@gmail.com</a></p>
    </Legal>
  );
}
