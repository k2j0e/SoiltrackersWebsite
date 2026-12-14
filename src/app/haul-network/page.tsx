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

export default function HaulNetwork() {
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
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(
        "That did not go through. Please try again, or email livia@soiltrackers.com."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Nav />
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.content}>
            <div className={`st-sub-caps ${styles.kicker}`}>SOILTRACKERS HAUL NETWORK</div>
            <h1 className={`st-h1 ${styles.title}`}>
              Get your truck on the list for spring work.
            </h1>
            <p className={styles.leadText}>
              We are signing dump truck fleets and owner-operators across Metro Vancouver and
              the Fraser Valley for hauling work this spring.
            </p>
            <ul className={styles.points}>
              <li>
                <i className="ri-check-line"></i> You set your hourly rate
              </li>
              <li>
                <i className="ri-check-line"></i> You say yes or no to each job
              </li>
              <li>
                <i className="ri-check-line"></i> Your own customers stay yours
              </li>
              <li>
                <i className="ri-check-line"></i> No fee to join
              </li>
            </ul>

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
      </main>
      <Footer />
    </>
  );
}
