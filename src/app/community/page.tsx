import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, CalendarDays, HeartHandshake, MapPin, Recycle, Sprout } from "lucide-react";
import { EventRegister } from "@/components/community/EventRegister";
import { communityActivities, impactStats } from "@/lib/data";
import { PageHero } from "@/components/shared/PageHero";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const [upcomingActivity, ...pastActivities] = communityActivities;

export const metadata: Metadata = {
  title: "Community Impact",
  description:
    "Community rides, tree planting, school device handovers, clean-ups, digital skills and support for families — the community impact work of Novacycle and its partners.",
};

export default function CommunityPage() {
  return (
    <>
      <PageHero
        eyebrow="Community impact"
        title="We exist to make life better, not just to move electronics."
        description="Our work reaches far beyond e-waste. Through partnerships and hands-on activities, we plant trees, clean up communities, fund digital inclusion and stand with the most vulnerable among us."
        breadcrumb={[{ label: "Community" }]}
        image="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=2000&q=80"
        imageAlt="Hands holding a seedling ready for planting"
      >
        <Button href="/partnerships" icon={<ArrowRight className="h-4 w-4" />}>
          Partner with us
        </Button>
      </PageHero>

      <section className="bg-cream py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="What we do together"
            title="Activities that change lives and landscapes."
            description="One gathering is coming up. The others are activities we have already carried out with our communities."
          />

          <div className="mt-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-500">Upcoming event</p>
            <article className="mt-4 overflow-hidden rounded-4xl border border-forest-100 bg-white shadow-card">
              <div className="relative aspect-[16/8] min-h-64 bg-forest-100">
                <Image
                  src={upcomingActivity.image}
                  alt={upcomingActivity.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 1100px"
                  className="object-cover object-[center_72%]"
                />
                <span className="absolute left-5 top-5 rounded-full bg-lime-400 px-3 py-1 text-xs font-bold text-forest-950">
                  Upcoming
                </span>
              </div>
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-forest-800">
                  <p className="inline-flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-forest-600" />
                    {upcomingActivity.date}
                  </p>
                  <p className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-forest-600" />
                    {upcomingActivity.location}
                  </p>
                </div>
                <h2 className="mt-4 text-2xl font-semibold text-forest-950">{upcomingActivity.title}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-forest-900/80 sm:text-base">
                  {upcomingActivity.description}
                </p>
                <EventRegister
                  event={{
                    title: upcomingActivity.title,
                    date: upcomingActivity.date,
                    location: upcomingActivity.location,
                  }}
                />
              </div>
            </article>
          </div>

          <div className="mt-14">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-500">Past activities</p>
            <div className="mt-4 grid gap-5 md:grid-cols-3">
              {pastActivities.map((activity) => (
                <article key={activity.title} className="overflow-hidden rounded-3xl border border-forest-100 bg-white shadow-card">
                  <div className="relative aspect-[4/3] bg-forest-100">
                    <Image
                      src={activity.image}
                      alt={activity.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-500">Past</p>
                    <h2 className="mt-2 text-lg font-semibold text-forest-950">{activity.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-forest-900/75">{activity.description}</p>
                    <div className="mt-4 grid grid-cols-1 gap-2 border-t border-forest-100 pt-4">
                      <p className="flex items-start gap-2 text-xs font-semibold text-forest-800">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600" />
                        <span>{activity.location}</span>
                      </p>
                      <p className="flex items-start gap-2 text-xs font-semibold text-forest-800">
                        <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-600" />
                        <span>{activity.date}</span>
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-forest-950 py-20 text-white lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="By the numbers"
            title="Small actions. Real, growing impact."
            description="Every device collected and every tree planted adds up to something bigger than us."
            align="center"
            tone="dark"
          />
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {impactStats.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 0.06}>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-7 text-center backdrop-blur">
                  <p className="font-display text-3xl font-bold text-lime-400 sm:text-4xl">{stat.value}</p>
                  <p className="mt-2 text-xs text-forest-100/80 sm:text-sm">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-cream py-20 lg:py-28">
        <Container className="grid gap-10 lg:grid-cols-3">
          {[
            {
              icon: Sprout,
              title: "Environmental restoration",
              text: "We restore degraded spaces through tree planting and community clean-ups, working with local schools and volunteers.",
            },
            {
              icon: Recycle,
              title: "Circular behaviour change",
              text: "Our drives teach communities that old electronics are resources, not rubbish — and make responsible disposal easy.",
            },
            {
              icon: HeartHandshake,
              title: "Social inclusion",
              text: "Refurbished devices, supplies and mentorship reach orphanages, schools and families who need a helping hand.",
            },
          ].map((item, index) => (
            <Reveal key={item.title} delay={index * 0.07}>
              <div className="h-full rounded-3xl border border-forest-100 bg-white p-8 shadow-card">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime-100 text-forest-700">
                  <item.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-6 text-lg font-semibold text-forest-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-forest-900/80">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </Container>
      </section>

      <CTASection
        title="Let's create impact together."
        description="We are always looking for organisations that share our belief in a cleaner, fairer future. Tell us what you care about."
        primaryLabel="Become a partner"
        primaryHref="/partnerships"
        whatsappMessage="Hello Novacycle! I'd like to talk about joining a community programme."
      />
    </>
  );
}
