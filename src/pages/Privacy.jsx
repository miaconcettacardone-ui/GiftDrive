import { PageHero } from "../components/Layout.jsx";
import { Section } from "../components/Bits.jsx";

export default function Privacy() {
  return (
    <>
      <PageHero label="Your details" title={<>How We Use Your <em>Information</em></>}>
        What we collect when you sign up, ask for help or send us a message, who can see it, and how to have it removed.
      </PageHero>
      <Section narrow className="privacy">
        <h3 className="h3">What we collect</h3>
        <ul className="guide-list">
          <li><strong>When you sign up to give or volunteer:</strong> your name, email, phone number, organization (if you give one), what you pledge or which shifts you pick, and any notes you add.</li>
          <li><strong>If you ask us to pick items up:</strong> your pickup address and the times that suit you.</li>
          <li><strong>When you ask for help or tell us about someone:</strong> a contact name and phone or email, the general area, how many adults and kids, kids' ages and what would help. We may later ask for an exact address so volunteers can bring a care package.</li>
          <li><strong>When you send a message:</strong> your name, email, phone (if you give it) and your message.</li>
          <li><strong>When you join the newsletter:</strong> your email and, if you give it, your first name.</li>
        </ul>

        <h3 className="h3 mt">How we use it</h3>
        <ul className="guide-list">
          <li>To run this drive: confirm your pledge or sign-up, send receipts and shopping lists, arrange drop-offs, pickups and deliveries, and reply to your messages.</li>
          <li>To thank you by name, only if you ticked the box saying we can.</li>
          <li>To let you know about future ProjectNEMO drives. You can ask us to stop at any time.</li>
          <li>To send the ProjectNEMO newsletter, only if you signed up for it. Reply "unsubscribe" to any newsletter email and we'll take you off the list.</li>
        </ul>

        <h3 className="h3 mt">Who can see it</h3>
        <ul className="guide-list">
          <li><strong>Only the drive organizers.</strong> Sign-ups, messages and help requests are kept in a private Google Sheet that only they can open.</li>
          <li><strong>We never sell or share your details,</strong> and we never publish names, addresses or help requests. The website only shows totals, such as how many items have been pledged.</li>
          <li><strong>Addresses</strong> are used only to arrange a pickup or a care package delivery.</li>
          <li><strong>Payments</strong> go through Zelle or, for cards, Stripe. We never see or store card or bank details.</li>
        </ul>

        <h3 className="h3 mt">How long we keep it, and removing it</h3>
        <ul className="guide-list">
          <li>We keep your contact details so we can invite you to future ProjectNEMO drives. Money and receipt records are kept as long as we need them for our accounts.</li>
          <li>Want your details removed, or want to see what we have? <a href="/contact.html">Send us a message</a> and we'll do it.</li>
          <li>If you're under 13, please ask a parent or guardian to sign up for you.</li>
        </ul>
        <p className="fineprint mt">Last updated December 4, 2026.</p>
      </Section>
    </>
  );
}
