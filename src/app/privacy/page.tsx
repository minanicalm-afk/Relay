import type { Metadata } from "next";
import { Lock, MessageCircle, UploadCloud } from "lucide-react";
import { mailtoUrl } from "@/lib/config";
import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Novacycle handles the information you share when booking a pickup, donating, selling electronics or partnering with us.",
};

const sections = [
  {
    title: "Information you share with us",
    body: "Contact, pickup, donation, partnership, event and sell forms send your name, email, phone, location, message and device details to Novacycle. We store that record so the team can respond. If you create an account, we also store your name, email, phone and a password hash. Signing in with Google shares the name and verified email Google provides.",
  },
  {
    title: "How we use it",
    body: "We use your information to reply to your enquiry, schedule pickups, calculate offers, coordinate donations and partnerships, and keep an operational record. Offer amounts on sell requests are calculated on our server from the device details and the price catalog. We email a copy of the form to our team and, when you give an email address, to you. We do not sell your personal information.",
  },
  {
    title: "Where it is processed",
    body: "The site is hosted on Vercel. Form and account records are stored in a Neon Postgres database in the United States. Email is sent through Resend. Google processes Google sign-in. WhatsApp is optional: some buttons open a chat with a message you can review before you send it. Those companies process data under their own terms.",
  },
  {
    title: "Photos and proof of ownership",
    body: "Device photos and proof-of-ownership files you attach to a sell offer are stored privately so our team can open them while reviewing the offer. They are not shown on the public site. Team profile photos uploaded by an administrator are stored so they can appear on the About page. Do not send identity documents through the website form.",
  },
  {
    title: "Accounts, cookies and retention",
    body: "A sign-in cookie named techgive_admin_session keeps you signed in. It is necessary for the account, lasts up to 12 hours, and is not used for advertising. We keep form and account records while we need them to provide the service and meet operational or legal record-keeping duties, then delete or de-identify them. There is no separate marketing cookie.",
  },
  {
    title: "Your choices",
    body: "You can ask what information we hold, ask for a correction, or ask us to delete it where we are able to. Email novacycletechnologies@gmail.com or use the contact details on this site. Confirming your email is required before earlier form submissions are attached to an account. Changing your email requires a new confirmation and does not move another person's records onto your account.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="A plain-language explanation of what we do — and do not do — with the information you share with Novacycle."
        breadcrumb={[{ label: "Privacy Policy" }]}
        image="https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=2000&q=80"
        imageAlt="A padlock resting on a laptop keyboard"
      />

      <section className="bg-cream py-16 lg:py-24">
        <Container className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <div>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-100 text-forest-700">
              <Lock className="h-6 w-6" />
            </span>
            <h2 className="mt-5 text-2xl font-semibold text-forest-950">
              Your trust matters to us.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-forest-900/75">
              We are a local team and we treat your details the way we would want
              ours treated. If anything here is unclear,{" "}
              <a href={mailtoUrl("Question about privacy")} className="font-semibold text-forest-700 underline underline-offset-4">
                send us a message
              </a>
              .
            </p>
            <div className="mt-7 space-y-3 rounded-3xl border border-forest-100 bg-white p-6 shadow-card text-sm">
              <p className="flex items-start gap-3 text-forest-900/75">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-forest-500" />
                Forms are stored and emailed. WhatsApp is an extra step you choose.
              </p>
              <p className="flex items-start gap-3 text-forest-900/75">
                <UploadCloud className="mt-0.5 h-4 w-4 shrink-0 text-forest-500" />
                Sell-form photos and receipts are stored privately for our team.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {sections.map((section, index) => (
              <article key={section.title} className="rounded-3xl border border-forest-100 bg-white p-7 shadow-card">
                <h3 className="text-lg font-semibold text-forest-950">
                  <span className="mr-2 text-forest-400">{String(index + 1).padStart(2, "0")}</span>
                  {section.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-forest-900/75">{section.body}</p>
              </article>
            ))}
            <p className="px-2 pt-2 text-xs text-forest-900/65">
              Last updated: December 2026. This notice describes the live site.
              Have a lawyer review it before you rely on it as legal advice.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
