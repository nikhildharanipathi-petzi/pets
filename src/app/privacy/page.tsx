import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Privacy policy — ${site.name}`,
  description: "What the Petzi and Petzi Partner apps collect, why, who sees it and how to delete it.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="This page covers the Petzi app for pet parents, the Petzi Partner app for walkers and the Petzi team, and this website. It says what we collect, why we need it, who sees it and how you can remove it.">
      <LegalSection title="Who we are">
        <p>
          Petzi arranges pet care at your home in Hyderabad, India, starting with dog walks. You can reach us about anything on this page at{" "}
          <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
      </LegalSection>

      <LegalSection title="What we collect in the Petzi app">
        <ul>
          <li><strong>Your phone number</strong>, to sign you in with a one-time code sent by SMS.</li>
          <li><strong>Your name</strong> and, if you add one, a profile photo.</li>
          <li><strong>Your pet&apos;s details</strong>: name, photo, breed, size, gender, age, weight, temperament and any medical notes you write.</li>
          <li><strong>Your pickup addresses</strong>, including the map position you choose.</li>
          <li><strong>Your location</strong>, only while you are using the app and only if you allow it, to fill in your pickup address. We do not follow your location in the background.</li>
          <li><strong>Your bookings</strong>: walks, plans, times, notes for the walker, ratings and refund requests.</li>
          <li><strong>Payment records</strong>: the amount, the status and the payment reference. Card, UPI and bank details are entered with our payment partner and are not stored by Petzi.</li>
          <li><strong>A device token</strong>, if you allow notifications, so we can tell you when a walker is on the way, when the walk starts and when your pet is home.</li>
        </ul>
      </LegalSection>

      <LegalSection title="What we collect in the Petzi Partner app">
        <ul>
          <li><strong>Your phone number and name</strong>, a profile photo, the area you work in and the documents you submit when you apply.</li>
          <li><strong>Your location while you are on duty</strong>, including when the app is in the background or the screen is off, so that walks near you can be offered to you and the pet parent can follow the walk live. Location sharing stops when you go off duty.</li>
          <li><strong>The route of each walk</strong>, its time and distance, and the photos you take at pickup and at drop-off.</li>
          <li><strong>Your walks and earnings</strong>, and a device token for booking alerts.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Why we use it">
        <ul>
          <li>To book, run and show you each walk, and to keep the pet safe with door codes, a live route and photos.</li>
          <li>To take payments and send refunds.</li>
          <li>To send the messages about your walks that you have allowed.</li>
          <li>To answer support requests and sort out problems with a walk.</li>
          <li>To prevent misuse of the service and to meet legal duties.</li>
        </ul>
        <p>We do not sell your information and we do not use it for advertising. The apps contain no third-party advertising or tracking.</p>
      </LegalSection>

      <LegalSection title="Who sees it">
        <ul>
          <li><strong>Your walker</strong> sees your pet&apos;s name, photo and notes, your pickup address and your first name, for the walks they are given.</li>
          <li><strong>The pet parent</strong> sees the walker&apos;s name, photo and rating, and the walker&apos;s position and route during the walk.</li>
          <li><strong>The Petzi team</strong> can see bookings, accounts and walk records to run the service and help with problems.</li>
          <li><strong>Companies that work for us</strong>, only as far as they need to: our hosting provider (data is stored in India), the SMS provider that sends your login code, our payment partner, the notification services of Apple, Google and Expo, and map providers.</li>
          <li><strong>Authorities</strong>, when the law requires it.</li>
        </ul>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <ul>
          <li>Pickup and drop-off photos of a walk are deleted about 72 hours after they are taken.</li>
          <li>Your account, pets, addresses and bookings stay until you delete your account.</li>
          <li>Payment and refund records are kept for as long as tax and accounting law requires.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Your choices">
        <ul>
          <li>See and change your details, pets and addresses in the app at any time.</li>
          <li>Turn location, notifications, camera and photo access on or off in your phone&apos;s settings.</li>
          <li>Delete your account in the app (Profile, then Delete account), or follow the steps on our <a href="/delete-account/">account deletion page</a>.</li>
          <li>Ask for a copy of your information, or raise a concern, by writing to <a href={`mailto:${site.email}`}>{site.email}</a>. We reply within 30 days.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Children">
        <p>Petzi is for adults. You must be 18 or older to use the apps, and we do not knowingly collect information from children.</p>
      </LegalSection>

      <LegalSection title="Security">
        <p>Information travels between the apps and our servers over encrypted connections, and each person can only reach their own records. No system is perfectly secure; if something goes wrong that affects you, we will tell you.</p>
      </LegalSection>

      <LegalSection title="This website">
        <p>If you sign up for early access on this website, we keep the email address and city you give us so we can write to you about Petzi. Ask us at any time to remove them.</p>
      </LegalSection>

      <LegalSection title="Changes to this policy">
        <p>When we change this page we update the date at the top. If a change is important, we will also tell you in the app.</p>
      </LegalSection>
    </LegalPage>
  );
}
