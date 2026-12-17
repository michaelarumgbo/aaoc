<script setup>
import ServiceGrid from '../../components/public/ServiceGrid.vue'
import { useUi } from '../../stores/ui'
const ui = useUi()
const marquee = [
  'Company Registration',
  'Business Name Registration',
  'Foundation / NGO Registration',
  'Club Registration',
  'Association Registration',
  'Tax Clearance Certificate',
  'TIN Application',
  'Annual Returns',
]
const marqueeLoop = [...marquee, ...marquee]
const steps = [
  {
    num: '01',
    title: 'Consult',
    desc: 'Tell us what you’re registering. We confirm eligibility and the exact documents required.',
  },
  {
    num: '02',
    title: 'Prepare',
    desc: 'We draft your forms, constitution, or resolutions and send them back for your sign-off.',
  },
  {
    num: '03',
    title: 'File',
    desc: 'We submit directly to the CAC or FIRS and track the application on your behalf.',
  },
  {
    num: '04',
    title: 'Certify',
    desc: 'You receive your certificate or registration number, plus copies for your records.',
  },
]
const why = [
  {
    icon: '§',
    title: 'Accredited filing agents',
    desc: 'We file directly with the CAC and FIRS portals, with no third-party runners and no guesswork.',
  },
  {
    icon: '₦',
    title: 'Transparent, fixed pricing',
    desc: 'You get one quote covering government fees and our service fee, before we start.',
  },
  {
    icon: '↻',
    title: 'Status you can check',
    desc: 'A named contact and reference number for every filing, so you always know where things stand.',
  },
  {
    icon: '✓',
    title: 'Compliance after registration',
    desc: 'Reminders for annual returns and clearance renewals, so your entity stays in good standing.',
  },
]
</script>
<template>
  <!-- HERO -->
  <section class="relative overflow-hidden pb-16 pt-16 md:pt-24">
    <div class="mx-auto grid max-w-295 items-center gap-14 px-5 sm:px-8 md:grid-cols-2">
      <div>
        <div v-reveal class="eyebrow mb-5 inline-flex items-center gap-2.5">
          <span class="inline-block h-px w-4 bg-gold"></span>CAC &amp; FIRS filing agents
        </div>
        <h1
          v-reveal
          class="max-w-155 text-[38px] font-semibold leading-[1.06] sm:text-[48px] lg:text-[60px]"
        >
          Get registered.<br />Stay <em class="font-medium italic text-gold">compliant.</em
          ><br />Operate with proof.
        </h1>
        <p v-reveal class="mt-5 max-w-120 text-[17.5px] leading-relaxed text-muted">
          AACO handles company incorporation, NGO and association registration, tax clearance, TIN,
          and annual returns: every certificate your business needs, filed correctly the first time.
        </p>
        <div v-reveal class="mt-8 flex flex-wrap gap-3.5">
          <RouterLink to="/consultation/new" class="btn btn-primary px-6 py-3.5"
            >Get Consultation</RouterLink
          >
          <RouterLink to="/services" class="btn btn-ghost px-6 py-3.5"
            >See all services →</RouterLink
          >
        </div>
      </div>
      <div v-reveal class="relative mt-6 flex h-85 items-center justify-center md:mt-0 md:h-120">
        <div
          class="absolute w-70 -translate-x-8 -rotate-6 border border-line bg-paper p-7 font-mono2 shadow-[0_8px_24px_rgba(16,30,43,0.06)] sm:w-75"
        >
          <div class="flex justify-between text-[9.5px] uppercase tracking-wider text-muted">
            <span>CAC / RC</span><span>FILED</span>
          </div>
          <div class="mb-2.5 mt-4 font-display text-[19px] font-semibold leading-tight text-navy">
            Certificate of Incorporation
          </div>
          <div class="mb-2 h-1.75 bg-line"></div>
          <div class="mb-2 h-1.75 bg-line"></div>
          <div class="mb-2 h-1.75 bg-line"></div>
          <div class="mb-2 h-1.75 w-[70%] bg-line"></div>
        </div>
        <div
          class="relative z-2 w-70 translate-x-8 translate-y-5 rotate-4 border border-line bg-paper p-7 font-mono2 shadow-[0_8px_24px_rgba(16,30,43,0.06)] sm:w-75"
        >
          <div class="flex justify-between text-[9.5px] uppercase tracking-wider text-muted">
            <span>FIRS / TIN</span><span>ISSUED</span>
          </div>
          <div class="mb-2.5 mt-4 font-display text-[19px] font-semibold leading-tight text-navy">
            Tax Clearance Certificate
          </div>
          <div class="mb-2 h-1.75 bg-line"></div>
          <div class="mb-2 h-1.75 bg-line"></div>
          <div class="mb-2 h-1.75 w-[60%] bg-line"></div>
        </div>
        <svg
          class="absolute left-1/2 top-1/2 z-3 h-35 w-35 -translate-x-1/2 -translate-y-1/2 -rotate-10 animate-seal-in sm:h-37.5 sm:w-37.5"
          viewBox="0 0 150 150"
          aria-hidden="true"
        >
          <circle cx="75" cy="75" r="70" fill="none" stroke="#A9834B" stroke-width="2" />
          <circle cx="75" cy="75" r="60" fill="none" stroke="#A9834B" stroke-width="1" />
          <path id="sealCircle" d="M 75,15 A 60,60 0 1 1 74.9,15" fill="none" />
          <text
            font-family="IBM Plex Mono, monospace"
            font-size="8.4"
            letter-spacing="2.5"
            fill="#A9834B"
          >
            <textPath href="#sealCircle">
              AACO · CHAMBERS · ABUJA · AACO · CHAMBERS · ABUJA ·
            </textPath>
          </text>
          <text
            x="75"
            y="70"
            text-anchor="middle"
            font-family="Fraunces, serif"
            font-size="30"
            font-weight="600"
            fill="#101E2B"
          >
            A
          </text>
          <text
            x="75"
            y="92"
            text-anchor="middle"
            font-family="IBM Plex Mono, monospace"
            font-size="9"
            letter-spacing="2"
            fill="#A9834B"
          >
            APPROVED
          </text>
        </svg>
      </div>
    </div>
  </section>

  <!-- MARQUEE -->
  <div
    class="overflow-hidden whitespace-nowrap border-y border-gold bg-navy py-4 text-cream"
    aria-hidden="true"
  >
    <div class="inline-flex animate-marquee">
      <span
        v-for="(m, i) in marqueeLoop"
        :key="i"
        class="inline-flex items-center gap-6 px-6 font-mono2 text-[13px] tracking-wide opacity-85 after:text-[8px] after:text-gold after:content-['◆']"
        >{{ m }}</span
      >
    </div>
  </div>

  <!-- SERVICES -->
  <section id="services" class="py-16 md:py-24">
    <div class="mx-auto max-w-295 px-5 sm:px-8">
      <div v-reveal class="mb-12 max-w-160 md:mb-14">
        <div class="eyebrow">SERVICES</div>
        <h2 class="mt-3 text-[28px] font-semibold leading-tight sm:text-[36px] lg:text-[40px]">
          Every filing, handled end to end
        </h2>
        <p class="mt-4 text-[16px] leading-relaxed text-muted">
          From first registration to yearly compliance, we prepare, submit, and track your paperwork
          with the Corporate Affairs Commission and the Federal Inland Revenue Service.
        </p>
      </div>
      <ServiceGrid />
    </div>
  </section>

  <!-- PROCESS -->
  <section id="process" class="bg-navy py-16 text-cream md:py-24">
    <div class="mx-auto max-w-295 px-5 sm:px-8">
      <div v-reveal class="mb-12 max-w-160 md:mb-14">
        <div
          class="font-mono2 text-[11.5px] font-medium uppercase tracking-[0.14em] text-gold-light"
        >
          HOW IT WORKS
        </div>
        <h2
          class="mt-3 text-[28px] font-semibold leading-tight !text-cream sm:text-[36px] lg:text-[40px]"
        >
          Four steps, start to certificate
        </h2>
        <p class="mt-4 text-[16px] leading-relaxed text-cream/65">
          We built our process around what usually goes wrong with self-filing: missing documents,
          rejected forms, and slow follow-up.
        </p>
      </div>
      <div v-reveal class="mt-5 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
        <div
          v-for="(s, i) in steps"
          :key="s.num"
          class="lg:pl-5"
          :class="i < steps.length - 1 ? 'lg:border-r lg:border-cream/15' : ''"
        >
          <div class="mb-4 font-display text-[15px] text-gold-light">{{ s.num }}</div>
          <h3 class="mb-2.5 text-xl font-semibold !text-cream">{{ s.title }}</h3>
          <p class="text-sm leading-relaxed text-cream/60">{{ s.desc }}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- WHY -->
  <section id="why" class="py-16 md:py-24">
    <div class="mx-auto max-w-295 px-5 sm:px-8">
      <div v-reveal class="mb-9 max-w-160">
        <div class="eyebrow">WHY AACO</div>
        <h2 class="mt-3 text-[28px] font-semibold leading-tight sm:text-[36px] lg:text-[40px]">
          Paperwork you don’t have to worry about
        </h2>
      </div>
      <div v-reveal class="grid gap-x-14 md:grid-cols-2">
        <div v-for="w in why" :key="w.title" class="flex gap-5 border-t border-line py-6">
          <div
            class="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-full border border-gold font-display text-[15px] text-gold"
          >
            {{ w.icon }}
          </div>
          <div>
            <h3 class="mb-1.5 font-body text-[17px] font-semibold">{{ w.title }}</h3>
            <p class="text-[14.5px] leading-relaxed text-muted">{{ w.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- CONTACT / CTA -->
  <section id="contact" class="bg-forest text-cream">
    <div
      class="mx-auto grid max-w-295 items-center gap-14 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-2"
    >
      <div v-reveal>
        <div
          class="font-mono2 text-[11.5px] font-medium uppercase tracking-[0.14em] text-gold-light"
        >
          GET STARTED
        </div>
        <h2
          class="mt-3 text-[28px] font-semibold leading-tight text-cream! sm:text-[36px] lg:text-[42px]"
        >
          Ready to get registered?
        </h2>
        <p class="mt-4 max-w-105 text-[16px] leading-relaxed text-cream/70">
          Start a chat with an agent now, or book a scheduled meeting on Google Meet, Zoom or Skype.
        </p>
        <div class="mt-9 flex flex-col gap-2.5 text-[14.5px] text-cream/75">
          <div>📍 Suite 217 Anbeez Plaza, Opp. Old CAC, Wuse Zone 5, FCT Abuja</div>
          <div>✉️ arumgboifeanyi@gmail.com</div>
          <div>☎ +234 903 189 0631</div>
        </div>
      </div>
      <div v-reveal class="border border-cream/15 bg-paper p-8 text-gray-800">
        <h3 class="font-display text-[23px] font-semibold">Choose how to start</h3>
        <p class="mb-6 mt-2 text-[14.5px] leading-relaxed text-muted">No account needed.</p>
        <div class="flex flex-col gap-3">
          <button type="button" class="btn btn-primary w-full py-3.5" @click="ui.openAgent()">
            Speak with an Agent
          </button>
          <RouterLink to="/booking" class="btn btn-ghost w-full py-3.5"
            >Book a scheduled meeting</RouterLink
          >
        </div>
      </div>
    </div>
  </section>
</template>
