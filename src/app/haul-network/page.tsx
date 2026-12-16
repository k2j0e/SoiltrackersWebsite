"use client";

import React, { useState } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import styles from "./page.module.css";

const TRUCK_TYPES = [
  { key: "tandem", label: "Tandem" },
  { key: "triaxle", label: "Tri-axle" },
  { key: "truck_pup", label: "Truck and pup" },
  { key: "end_dump", label: "End dump" },
] as const;

type TruckKey = (typeof TRUCK_TYPES)[number]["key"];

const AREAS = [
  "Vancouver, Burnaby, North Shore",
  "Richmond, Delta",
  "Surrey, Langley",
  "Tri-Cities, Maple Ridge",
  "Abbotsford, Chilliwack",
  "Somewhere else",
];

const emptyByType: Record<TruckKey, string> = {
  tandem: "",
  triaxle: "",
  truck_pup: "",
  end_dump: "",
};

const STATS = [
  { number: "$0", label: "to join", text: "No sign-up fee and no monthly fee." },
  {
    number: "100%",
    label: "of your rate",
    text: "Our margin is added on top and paid by the contractor.",
  },
  {
    number: "Yes / No",
    label: "on every job",
    text: "You decide what you take. There are no minimums.",
  },
  {
    number: "1 day",
    label: "to a real call",
    text: "Livia calls you within one business day.",
  },
];

const REASONS = [
  {
    icon: "ri-money-dollar-circle-line",
    title: "You set the rate",
    text: "Tell us your hourly rate for each truck type. Our margin goes on top of it, not out of your pocket.",
  },
  {
    icon: "ri-checkbox-circle-line",
    title: "You choose the jobs",
    text: "We call with work and you say yes or no. Turn down what does not suit you. Nothing is held against you.",
  },
  {
    icon: "ri-lock-line",
    title: "Your customers stay yours",
    text: "List the contractors you already haul for. We will not offer network trucks to them, and that is written into the agreement.",
  },
  {
    icon: "ri-map-pin-time-line",
    title: "Every hour on record",
    text: "Each truck connects by camera or GPS, so your hours and loads are recorded. If a ticket is questioned, you have the proof.",
  },
  {
    icon: "ri-file-list-3-line",
    title: "We handle the paperwork",
    text: "We find the job, bill the contractor and pay you. You deal with one company instead of chasing ten.",
  },
  {
    icon: "ri-user-voice-line",
    title: "Local, and a real person",
    text: "We are based in Richmond. You talk to Livia Dennison by phone, not to a call centre.",
  },
];

const STEPS = [
  {
    title: "Tell us your trucks",
    text: "Fill in the form below. It takes about two minutes.",
  },
  {
    title: "Livia calls you",
    text: "Within one business day, to go over your trucks, rates and questions.",
  },
  {
    title: "Connect your trucks",
    text: "Already run cameras or GPS? We connect them. If not, Livia goes through the options.",
  },
  {
    title: "Say yes to the jobs you want",
    text: "We call when a contractor needs trucks. You decide each time.",
  },
];

const FAQ = [
  {
    q: "Is there a fee to join?",
    a: "No. There is no sign-up fee and no monthly fee.",
  },
  {
    q: "What is your cut?",
    a: "Nothing comes out of your rate. We add our margin on top when we quote the contractor.",
  },
  {
    q: "Do I need a camera?",
    a: "Each truck we dispatch has to be connected to our platform by a camera or GPS, so its loads can be recorded. If you already run one, we connect it. If you do not, Livia will go through the options with you.",
  },
  {
    q: "How do I get paid?",
    a: "We bill the contractor and pay you. The payment terms are set out in a short agreement that you see before your first job.",
  },
  {
    q: "How much work will I get?",
    a: "We cannot promise a volume, and you should be wary of anyone who does before the season starts. We are signing fleets now and lining up contractors for the spring.",
  },
  {
    q: "Will you take my customers?",
    a: "No. You list the contractors you already haul for, and we do not offer network trucks to them.",
  },
  {
    q: "Do I sign anything today?",
    a: "No. Registering only tells us what you run. There is a short agreement before your first job.",
  },
];

const money = (n: number) => "$" + Math.round(n).toLocaleString("en-CA");

export default function HaulNetwork() {
  // Idle truck calculator
  const [calcRate, setCalcRate] = useState(130);
  const [calcHours, setCalcHours] = useState(8);
  const [calcDays, setCalcDays] = useState(4);
  const idleMonthly = calcRate * calcHours * calcDays;

  // Sign-up form
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [company, setCompany] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [trucks, setTrucks] = useState<Record<TruckKey, string>>({ ...emptyByType });
  const [rates, setRates] = useState<Record<TruckKey, string>>({ ...emptyByType });
  const [minHours, setMinHours] = useState("");
  const [areas, setAreas] = useState<string[]>([]);
  const [cameras, setCameras] = useState("");
  const [cameraMake, setCameraMake] = useState("");
  const [ownCustomers, setOwnCustomers] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const toggleArea = (area: string) =>
    setAreas((prev) => (prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const total = TRUCK_TYPES.reduce(
      (sum, t) => sum + Math.max(0, parseInt(trucks[t.key], 10) || 0),
      0
    );
    if (phone.replace(/\D/g, "").length < 10) {
      setError("Please enter a phone number with area code.");
      return;
    }
    if (total < 1) {
      setError("Please enter how many trucks you run.");
      return;
    }
    if (!consent) {
      setError("Please tick the box so we are allowed to contact you.");
      return;
    }

    setSubmitting(true);
    try {
      const source =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("src") || "direct"
          : "direct";
      const res = await fetch("/api/haul-network", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company,
          name,
          phone,
          email,
          trucks,
          rates,
          minHours,
          areas,
          cameras,
          cameraMake,
          ownCustomers,
          notes,
          consent,
          website,
          source,
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      setSubmitted(true);
      document.getElementById("join")?.scrollIntoView({ behavior: "smooth" });
    } catch {
      setError("That did not go through. Please try again, or email livia@soiltrackers.com.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Nav primaryCtaLabel="Join the Haul Network" primaryCtaHref="/haul-network#join" />
      <main className={styles.page}>
        {/* HERO */}
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <div className={`st-sub-caps ${styles.kickerLight}`}>SOILTRACKERS HAUL NETWORK</div>
              <h1 className={styles.heroTitle}>
                Your truck <span>shouldn&apos;t sit.</span>
              </h1>
              <p className={styles.heroText}>
                We are signing dump truck fleets and owner-operators across Metro Vancouver and
                the Fraser Valley for hauling work this spring. You set the rate. You pick the
                jobs.
              </p>
              <div className={styles.heroCtas}>
                <a href="#join" className={`${styles.btnLeaf} st-button-txt`}>
                  Tell us your trucks <i className="ri-arrow-right-line"></i>
                </a>
                <a href="#how" className={`${styles.btnGhost} st-button-txt`}>
                  See how it works
                </a>
              </div>
              <p className={styles.heroNote}>
                <i className="ri-time-line"></i> Free to join. Takes about two minutes.
              </p>
            </div>

            {/* Idle truck calculator */}
            <div className={styles.calc} aria-labelledby="calc-title">
              <div className={`st-sub-caps ${styles.calcKicker}`}>DO THE MATH</div>
              <h2 id="calc-title" className={styles.calcTitle}>
                What does an idle truck cost you?
              </h2>

              <div className={styles.slider}>
                <div className={styles.sliderHead}>
                  <label htmlFor="calcRate">Your hourly rate</label>
                  <strong>{money(calcRate)}</strong>
                </div>
                <input
                  id="calcRate"
                  type="range"
                  min={80}
                  max={220}
                  step={5}
                  value={calcRate}
                  onChange={(e) => setCalcRate(Number(e.target.value))}
                />
              </div>

              <div className={styles.slider}>
                <div className={styles.sliderHead}>
                  <label htmlFor="calcHours">Hours in a working day</label>
                  <strong>{calcHours}</strong>
                </div>
                <input
                  id="calcHours"
                  type="range"
                  min={4}
                  max={12}
                  step={1}
                  value={calcHours}
                  onChange={(e) => setCalcHours(Number(e.target.value))}
                />
              </div>

              <div className={styles.slider}>
                <div className={styles.sliderHead}>
                  <label htmlFor="calcDays">Days it sits each month</label>
                  <strong>{calcDays}</strong>
                </div>
                <input
                  id="calcDays"
                  type="range"
                  min={1}
                  max={15}
                  step={1}
                  value={calcDays}
                  onChange={(e) => setCalcDays(Number(e.target.value))}
                />
              </div>

              <div className={styles.calcResult} aria-live="polite">
                <span className={styles.calcNumber}>{money(idleMonthly)}</span>
                <span className={styles.calcLabel}>a month your truck is not billing</span>
              </div>
              <p className={styles.calcNote}>
                These are your own numbers, not a promise of work. We cannot guarantee volume
                and we will not pretend to.
              </p>
            </div>
          </div>
        </section>

        {/* STAT BAND */}
        <section className={styles.stats} aria-label="The deal in four numbers">
          <div className={styles.statsInner}>
            {STATS.map((s) => (
              <div key={s.label} className={styles.stat}>
                <div className={styles.statNumber}>{s.number}</div>
                <div className={styles.statLabel}>{s.label}</div>
                <p className={styles.statText}>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* REASONS */}
        <section className={styles.section}>
          <div className={styles.inner}>
            <div className={`st-sub-caps ${styles.kicker}`}>WHY JOIN</div>
            <h2 className={styles.h2}>Six reasons that hold up on a job site.</h2>
            <p className={styles.lead}>
              Built around the things owners tell us they are tired of: rate squeezing, lost
              customers and arguments over tickets.
            </p>
            <div className={styles.reasons}>
              {REASONS.map((r, i) => (
                <div key={r.title} className={styles.reason}>
                  <div className={styles.reasonTop}>
                    <span className={styles.reasonIcon}>
                      <i className={r.icon}></i>
                    </span>
                    <span className={styles.reasonIndex}>0{i + 1}</span>
                  </div>
                  <h3 className={styles.reasonTitle}>{r.title}</h3>
                  <p className={styles.reasonText}>{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHY NOW */}
        <section className={styles.why}>
          <div className={styles.inner}>
            <div className={styles.whyGrid}>
              <div>
                <div className={`st-sub-caps ${styles.kickerLight}`}>WHY CONTRACTORS NEED THIS</div>
                <h2 className={styles.h2Light}>The rules changed. Proof of every load now matters.</h2>
                <p className={styles.whyText}>
                  Contractors moving soil off regulated sites have to show where it went. A
                  truck with a recorded route does that for them. That record is what we offer
                  contractors, and it is the reason to call the network before the next number
                  on their list.
                </p>
                <a
                  className={styles.sourceLink}
                  href="https://www2.gov.bc.ca/gov/content/environment/air-land-water/site-remediation/soil-relocation"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Source: Government of BC, soil relocation <i className="ri-external-link-line"></i>
                </a>
              </div>
              <div className={styles.facts}>
                <div className={styles.fact}>
                  <div className={styles.factNumber}>March 2023</div>
                  <p>
                    BC began requiring notice before soil is relocated from many commercial and
                    industrial sites.
                  </p>
                </div>
                <div className={styles.fact}>
                  <div className={styles.factNumber}>30 m³</div>
                  <p>The project volume at which the notice requirement generally applies.</p>
                </div>
                <div className={styles.fact}>
                  <div className={styles.factNumber}>7 days</div>
                  <p>How far ahead of the start date the notice has to be filed.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className={styles.section} id="how">
          <div className={styles.inner}>
            <div className={`st-sub-caps ${styles.kicker}`}>HOW IT WORKS</div>
            <h2 className={styles.h2}>Four steps from this page to your first job.</h2>
            <ol className={styles.steps}>
              {STEPS.map((s, i) => (
                <li key={s.title} className={styles.step}>
                  <span className={styles.stepPin} aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 className={styles.stepTitle}>{s.title}</h3>
                  <p className={styles.stepText}>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section className={styles.sectionMuted}>
          <div className={styles.innerNarrow}>
            <div className={`st-sub-caps ${styles.kicker}`}>STRAIGHT ANSWERS</div>
            <h2 className={styles.h2}>The questions owners ask first.</h2>
            <div className={styles.faq}>
              {FAQ.map((f) => (
                <details key={f.q} className={styles.faqItem}>
                  <summary>
                    {f.q}
                    <i className="ri-add-line"></i>
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* FORM */}
        <section className={styles.join} id="join">
          <div className={styles.container}>
            <div className={styles.content}>
              <div className={`st-sub-caps ${styles.kicker}`}>JOIN THE HAUL NETWORK</div>
              <h2 className={`st-h1 ${styles.title}`}>Get your truck on the list for spring work.</h2>
              <p className={styles.leadText}>
                Tell us what you run. Livia Dennison will call you within one business day.
              </p>

              {submitted ? (
                <div className={styles.confirmationCard} role="status">
                  <div className={styles.checkCircle}>
                    <i className="ri-checkbox-circle-fill"></i>
                  </div>
                  <h3 className={styles.confTitle}>Thanks. You are on the list.</h3>
                  <p className={styles.confText}>
                    Thanks, <strong>{name}</strong>. Livia Dennison will call you at{" "}
                    <strong>{phone}</strong> within 1 business day to go over your trucks and
                    answer your questions.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className={styles.form}>
                  <div className={styles.fieldRow}>
                    <div className={styles.field}>
                      <label htmlFor="company">Company name</label>
                      <input
                        type="text"
                        id="company"
                        autoComplete="organization"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                      />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="name">Your name</label>
                      <input
                        type="text"
                        id="name"
                        autoComplete="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className={styles.fieldRow}>
                    <div className={styles.field}>
                      <label htmlFor="phone">Phone</label>
                      <input
                        type="tel"
                        id="phone"
                        autoComplete="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="email">
                        Email <span className={styles.optional}>(optional)</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <fieldset className={styles.group}>
                    <legend>
                      Your trucks and rates{" "}
                      <span className={styles.optional}>
                        Enter a count for each type you run. Rates are optional.
                      </span>
                    </legend>
                    <div className={styles.truckHead} aria-hidden="true">
                      <span>Truck type</span>
                      <span>How many</span>
                      <span>Hourly rate ($)</span>
                    </div>
                    {TRUCK_TYPES.map((t) => (
                      <div key={t.key} className={styles.truckRow}>
                        <span className={styles.truckLabel}>{t.label}</span>
                        <input
                          type="number"
                          min={0}
                          max={500}
                          inputMode="numeric"
                          placeholder="0"
                          aria-label={`${t.label}: how many`}
                          value={trucks[t.key]}
                          onChange={(e) => setTrucks({ ...trucks, [t.key]: e.target.value })}
                        />
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="Optional"
                          aria-label={`${t.label}: hourly rate in dollars`}
                          value={rates[t.key]}
                          onChange={(e) => setRates({ ...rates, [t.key]: e.target.value })}
                        />
                      </div>
                    ))}
                    <div className={`${styles.field} ${styles.minHours}`}>
                      <label htmlFor="minHours">
                        Minimum hours per call-out{" "}
                        <span className={styles.optional}>(optional)</span>
                      </label>
                      <input
                        type="text"
                        id="minHours"
                        inputMode="numeric"
                        value={minHours}
                        onChange={(e) => setMinHours(e.target.value)}
                      />
                    </div>
                  </fieldset>

                  <fieldset className={styles.group}>
                    <legend>
                      Where do you work?{" "}
                      <span className={styles.optional}>Tick all that apply.</span>
                    </legend>
                    <div className={styles.checks}>
                      {AREAS.map((area) => (
                        <label key={area} className={styles.check}>
                          <input
                            type="checkbox"
                            checked={areas.includes(area)}
                            onChange={() => toggleArea(area)}
                          />
                          {area}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className={styles.group}>
                    <legend>Do your trucks have dash cameras?</legend>
                    <div className={styles.radios}>
                      {["Yes, all of them", "Some of them", "No"].map((opt) => (
                        <label key={opt} className={styles.check}>
                          <input
                            type="radio"
                            name="cameras"
                            checked={cameras === opt}
                            onChange={() => setCameras(opt)}
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                    {(cameras === "Yes, all of them" || cameras === "Some of them") && (
                      <div className={`${styles.field} ${styles.minHours}`}>
                        <label htmlFor="cameraMake">
                          Which make or provider?{" "}
                          <span className={styles.optional}>(optional)</span>
                        </label>
                        <input
                          type="text"
                          id="cameraMake"
                          value={cameraMake}
                          onChange={(e) => setCameraMake(e.target.value)}
                        />
                      </div>
                    )}
                  </fieldset>

                  <div className={styles.field}>
                    <label htmlFor="ownCustomers">
                      Customers that stay yours{" "}
                      <span className={styles.optional}>
                        (optional) List the contractors you already haul for. We will not offer
                        network trucking to them.
                      </span>
                    </label>
                    <textarea
                      id="ownCustomers"
                      rows={3}
                      value={ownCustomers}
                      onChange={(e) => setOwnCustomers(e.target.value)}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="notes">
                      Anything else we should know?{" "}
                      <span className={styles.optional}>(optional)</span>
                    </label>
                    <textarea
                      id="notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>

                  <label className={`${styles.check} ${styles.consent}`}>
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                    />
                    I agree that Soiltrackers may contact me by phone, text and email about the
                    Haul Network. I can ask to stop at any time.
                  </label>

                  {/* Honeypot: hidden from people, tempting to bots */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className={styles.honeypot}
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />

                  {error && (
                    <p role="alert" className={styles.error}>
                      <i className="ri-error-warning-line"></i> {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className={`${styles.submitBtn} st-button-txt`}
                    style={submitting ? { opacity: 0.6, cursor: "wait" } : undefined}
                  >
                    {submitting ? "Sending…" : "Tell us your trucks"}{" "}
                    {!submitting && <i className="ri-arrow-right-line"></i>}
                  </button>

                  <p className={styles.formNote}>
                    Livia Dennison will call you within 1 business day. Questions?
                    livia@soiltrackers.com
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
