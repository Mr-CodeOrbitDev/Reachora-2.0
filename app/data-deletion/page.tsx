import Legal from "@/components/Legal";
export const metadata = { title: "Data deletion | Reachora" };
export default function DataDeletion({ searchParams }: { searchParams: { code?: string } }) {
  return (
    <Legal title="Data deletion">
      {searchParams.code && <p className="rounded-lg bg-green-50 p-3 text-green-800">Your deletion request was received. Confirmation code: <b>{searchParams.code}</b>. Reachora does not keep your Facebook data on its servers, so there is nothing further stored to remove.</p>}
      <p>Reachora does not keep a database of your personal data. The only thing stored is your Facebook access token, inside a cookie on your own device. To remove everything:</p>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Open Reachora and tap Log out. This deletes the cookie from your device.</li>
        <li>In Facebook, go to Settings &amp; privacy &gt; Settings &gt; Business integrations, find Reachora and choose Remove. This revokes all access.</li>
        <li>Optional: clear the app&apos;s data in your phone settings to remove the language and display preferences.</li>
      </ol>
      <p>If you start a deletion request from Facebook, you will receive a confirmation code that you can check on this page. For any help, email <a className="text-azure underline" href="mailto:mr.codeorbit.dev@gmail.com">mr.codeorbit.dev@gmail.com</a>.</p>
    </Legal>
  );
}
