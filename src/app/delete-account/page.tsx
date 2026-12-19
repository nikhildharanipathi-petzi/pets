import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Delete your account — ${site.name}`,
  description: "How to delete your Petzi or Petzi Partner account and what is removed.",
  alternates: { canonical: "/delete-account/" },
};

export default function DeleteAccountPage() {
  return (
    <LegalPage title="Delete your account" intro="You can delete your Petzi or Petzi Partner account yourself in the app, or ask us to do it for you. Deleting an account cannot be undone.">
      <LegalSection title="In the Petzi app">
        <ul>
          <li>Open the app and sign in.</li>
          <li>Tap the profile button at the top of Home.</li>
          <li>Scroll to the bottom and tap <strong>Delete account</strong>, then confirm.</li>
        </ul>
      </LegalSection>

      <LegalSection title="In the Petzi Partner app">
        <ul>
          <li>Open the app and sign in.</li>
          <li>Go to <strong>Profile</strong> (walkers) or <strong>Manage</strong> (Petzi team).</li>
          <li>Tap <strong>Delete account</strong>, then confirm.</li>
        </ul>
      </LegalSection>

      <LegalSection title="If you can't use the app">
        <p>
          Write to <a href={`mailto:${site.email}?subject=Delete%20my%20Petzi%20account`}>{site.email}</a> from any email address and tell us the mobile number on the account. We may send a code to that number to check the request is yours. We delete the account within 7 days.
        </p>
      </LegalSection>

      <LegalSection title="What is deleted">
        <ul>
          <li>Your sign-in, your name and photo, your pets and their photos, and your addresses.</li>
          <li>Walks that have not started are cancelled. A walk that is in progress has to finish first.</li>
        </ul>
      </LegalSection>

      <LegalSection title="What we keep">
        <ul>
          <li>Payment and refund records, for as long as tax and accounting law requires. They are no longer linked to a sign-in.</li>
          <li>A record that the account was deleted.</li>
        </ul>
      </LegalSection>
    </LegalPage>
  );
}
