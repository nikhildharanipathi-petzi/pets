import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Terms of service — ${site.name}`,
  description: "The terms for using the Petzi and Petzi Partner apps.",
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      intro="These terms apply when you use the Petzi app, the Petzi Partner app or this website. By creating an account you agree to them. The Pet care terms you read and accept in the Petzi app are part of these terms.">
      <LegalSection title="The service">
        <p>Petzi arranges pet care at your home in Hyderabad, India, starting with dog walks. Walks are carried out by walkers who apply through the Petzi Partner app and are approved by the Petzi team before they can take a walk.</p>
        <p>A walk is exercise and company for your pet. It is not training, grooming or medical care.</p>
      </LegalSection>

      <LegalSection title="Your account">
        <ul>
          <li>You must be 18 or older, and you sign in with your own mobile number.</li>
          <li>Keep the details in your account correct, and do not let anyone else use it.</li>
          <li>We may pause or close an account that is used to harm, deceive or abuse walkers, pet parents, pets or the Petzi team.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Booking a walk">
        <ul>
          <li>A walk is booked at least 1 hour before it starts and at most 48 hours ahead.</li>
          <li>Each pet can have one walk in the morning and one in the evening on a day.</li>
          <li>A booking is confirmed when a walker accepts it. Until then the app shows that we are finding a walker.</li>
          <li>You book for a pet you own, or with its owner&apos;s permission, and you tell us honestly about its health and behaviour.</li>
        </ul>
      </LegalSection>

      <LegalSection title="At the door">
        <ul>
          <li>Someone aged 18 or older is at the door at pickup and at drop-off.</li>
          <li>A walk starts only when the walker enters your pickup code and ends only with your drop-off code. Share a code only with your walker, at your door.</li>
          <li>You provide a collar or harness that fits and a leash in good condition. Your pet stays on its leash for the whole walk.</li>
          <li>A walker may decline a walk, shorten it or bring your pet home early if it is not safe for your pet, for them or for other people.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Prices and payment">
        <ul>
          <li>You pay in the app when you book. The price you see at checkout is the price you pay.</li>
          <li>A single walk is one walk. A plan gives you a number of walks to use while the plan runs; paying books the first one and you book the rest when you like.</li>
          <li>Coupons and offers apply as described where they are shown.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Changing, cancelling and refunds">
        <ul>
          <li>You can move a walk to another day or time in the app until an hour before pickup.</li>
          <li>You can cancel a walk until the walker sets off. When you cancel a walk or a plan, the app shows what comes back to you before you confirm.</li>
          <li>A plan walk you cancel before it starts goes back to your plan.</li>
          <li>If a walk did not go well, or nobody came, you can ask for a refund from that walk&apos;s page within 7 days. The Petzi team reviews each request.</li>
          <li>An approved refund goes back to the way you paid. Banks usually take 5 to 7 working days to show it.</li>
        </ul>
      </LegalSection>

      <LegalSection title="If something goes wrong on a walk">
        <ul>
          <li>If your pet is hurt or falls ill, the walker tells you and the Petzi team straight away.</li>
          <li>If we cannot reach you and it cannot wait, you allow Petzi to take your pet to the nearest vet that is open. You pay the vet&apos;s bill, unless the walker&apos;s carelessness caused the harm.</li>
          <li>You are responsible for harm or damage your pet causes to people, animals or property.</li>
          <li>Petzi is not responsible for a condition your pet already had, or for a problem caused by something you did not tell us.</li>
        </ul>
      </LegalSection>

      <LegalSection title="For walkers using Petzi Partner">
        <ul>
          <li>The details and documents you give when you apply are true and yours.</li>
          <li>You accept only walks you can do, arrive on time, and follow the pickup and drop-off steps in the app, including the codes and the photos.</li>
          <li>While you are on duty the app shares your location, also in the background, so walks can be offered to you and followed live.</li>
          <li>You treat every pet with care, keep it on its leash, and tell the pet parent and the Petzi team at once if anything goes wrong.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Our responsibility">
        <p>We work to make every walk safe and on time, but we cannot promise that the apps will always be available or free of mistakes. As far as the law allows, Petzi&apos;s responsibility to you for a booking is limited to the amount you paid for it. Nothing in these terms takes away rights that the law gives you and that cannot be given up.</p>
      </LegalSection>

      <LegalSection title="Your information">
        <p>How we collect and use information is set out in our <a href="/privacy/">Privacy policy</a>. You can delete your account at any time, as described on our <a href="/delete-account/">account deletion page</a>.</p>
      </LegalSection>

      <LegalSection title="Changes and contact">
        <p>When we change these terms we update the date at the top, and we ask you to agree again in the app if the Pet care terms change. These terms are governed by the laws of India, and the courts of Hyderabad have jurisdiction.</p>
        <p>Questions: <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      </LegalSection>
    </LegalPage>
  );
}
