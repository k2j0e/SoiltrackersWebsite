"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "./HowItWorks.module.css";

const STEPS = [
  {
    tag: "About 2 minutes",
    title: "Tell us your trucks",
    text: "Fill in the short form on this page: what you run, where you work, and your rates if you want to share them.",
  },
  {
    tag: "Within 1 business day",
    title: "Livia calls you",
    text: "A real conversation about your trucks, your rates and your questions. No pressure and nothing to sign.",
  },
  {
    tag: "Use what you have",
    title: "Connect your trucks",
    text: "Already run cameras or GPS? We connect them. If you do not, Livia goes through the options with you.",
  },
  {
    tag: "Your call, every time",
    title: "Say yes to the jobs you want",
    text: "When a contractor needs trucks, we call. You take the job or pass on it. Every load you haul is recorded.",
  },
];

const STEP_MS = 5200;

function Truck({ moving }: { moving: boolean }) {
  return (
    <svg
      className={`${styles.truckSvg} ${moving ? styles.truckMoving : ""}`}
      viewBox="0 0 96 52"
      aria-hidden="true"
    >
      {/* dump box */}
      <path d="M4 12 L58 12 L62 34 L8 34 Z" fill="#AADD66" />
      <path d="M4 12 L58 12 L59 17 L5 17 Z" fill="#8cc94a" />
      {/* soil */}
      <path d="M10 12 Q22 2 34 8 Q44 1 54 12 Z" fill="#5b4632" />
      {/* frame */}
      <rect x="6" y="34" width="80" height="5" rx="2" fill="#0b2a21" />
      {/* cab */}
      <path d="M64 18 L78 18 L88 28 L88 39 L64 39 Z" fill="#ffffff" />
      <path d="M68 21 L77 21 L84 28 L68 28 Z" fill="#9cc7d8" />
      {/* wheels */}
      <g className={styles.wheel} style={{ transformOrigin: "20px 42px" }}>
        <circle cx="20" cy="42" r="8" fill="#0b1f19" />
        <circle cx="20" cy="42" r="3" fill="#cfd8d3" />
        <rect x="19.3" y="35" width="1.4" height="14" fill="#cfd8d3" opacity="0.7" />
      </g>
      <g className={styles.wheel} style={{ transformOrigin: "38px 42px" }}>
        <circle cx="38" cy="42" r="8" fill="#0b1f19" />
        <circle cx="38" cy="42" r="3" fill="#cfd8d3" />
        <rect x="37.3" y="35" width="1.4" height="14" fill="#cfd8d3" opacity="0.7" />
      </g>
      <g className={styles.wheel} style={{ transformOrigin: "76px 42px" }}>
        <circle cx="76" cy="42" r="8" fill="#0b1f19" />
        <circle cx="76" cy="42" r="3" fill="#cfd8d3" />
        <rect x="75.3" y="35" width="1.4" height="14" fill="#cfd8d3" opacity="0.7" />
      </g>
    </svg>
  );
}

function Scene({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className={styles.scene}>
        <div className={styles.sceneLabel}>The form</div>
        <div className={styles.formMock}>
          <div className={`${styles.formLine} ${styles.d1}`}>
            <span>Company</span>
            <strong>Your company name</strong>
            <i className="ri-check-line"></i>
          </div>
          <div className={`${styles.formLine} ${styles.d2}`}>
            <span>Trucks</span>
            <strong>3 tandems, 1 truck and pup</strong>
            <i className="ri-check-line"></i>
          </div>
          <div className={`${styles.formLine} ${styles.d3}`}>
            <span>Area</span>
            <strong>Surrey, Langley</strong>
            <i className="ri-check-line"></i>
          </div>
          <div className={`${styles.mockBtn} ${styles.d4}`}>
            Tell us your trucks <i className="ri-arrow-right-line"></i>
          </div>
        </div>
        <div className={`${styles.sceneFoot} ${styles.d5}`}>
          <i className="ri-checkbox-circle-fill"></i> Sent. That is all it takes.
        </div>
      </div>
    );
  }
  if (step === 1) {
    return (
      <div className={styles.scene}>
        <div className={styles.sceneLabel}>Your phone</div>
        <div className={styles.callCard}>
          <div className={styles.ringWrap}>
            <span className={styles.ring}></span>
            <span className={`${styles.ring} ${styles.ring2}`}></span>
            <div className={styles.avatar}>LD</div>
          </div>
          <div className={styles.callName}>Livia Dennison</div>
          <div className={styles.callSub}>SoilTrackers Haul Network</div>
          <div className={styles.callActions}>
            <span className={styles.callDecline}>
              <i className="ri-phone-fill"></i>
            </span>
            <span className={styles.callAccept}>
              <i className="ri-phone-fill"></i>
            </span>
          </div>
        </div>
        <div className={`${styles.sceneFoot} ${styles.d3}`}>
          <i className="ri-chat-smile-2-line"></i> Your trucks, your rates, your questions.
        </div>
      </div>
    );
  }
  if (step === 2) {
    return (
      <div className={styles.scene}>
        <div className={styles.sceneLabel}>Your truck</div>
        <div className={styles.connect}>
          <div className={styles.connectTruck}>
            <Truck moving={false} />
            <span className={styles.signal}></span>
            <span className={`${styles.signal} ${styles.signal2}`}></span>
          </div>
          <div className={styles.chips}>
            <div className={`${styles.chip} ${styles.d1}`}>
              <i className="ri-camera-lens-line"></i> Camera or GPS found
            </div>
            <div className={`${styles.chip} ${styles.d2}`}>
              <i className="ri-link"></i> Linked to the platform
            </div>
            <div className={`${styles.chip} ${styles.chipLive} ${styles.d3}`}>
              <i className="ri-checkbox-circle-fill"></i> Truck is live
            </div>
          </div>
        </div>
        <div className={`${styles.sceneFoot} ${styles.d4}`}>
          <i className="ri-shield-check-line"></i> From here, your hours and loads are on record.
        </div>
      </div>
    );
  }
  return (
    <div className={styles.scene}>
      <div className={styles.sceneLabel}>Example job offer</div>
      <div className={styles.offer}>
        <div className={styles.offerTop}>
          <i className="ri-map-pin-2-fill"></i>
          <div>
            <strong>2 tandems needed</strong>
            <span>Surrey · Tomorrow, 7:00 am · About 8 hours</span>
          </div>
        </div>
        <div className={styles.offerRate}>
          <span>Paid at</span>
          <strong>Your rate</strong>
        </div>
        <div className={styles.offerBtns}>
          <span className={styles.offerNo}>Pass</span>
          <span className={styles.offerYes}>
            Yes, I&apos;ll take it <i className="ri-check-line"></i>
          </span>
        </div>
      </div>
      <div className={`${styles.sceneFoot} ${styles.d4}`}>
        <i className="ri-truck-fill"></i> Dispatched. Every load recorded.
      </div>
    </div>
  );
}

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Respect reduced motion: no auto-advance.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Only run while the section is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = inView && !paused && !reduced;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % STEPS.length), STEP_MS);
    return () => window.clearTimeout(t);
  }, [active, running]);

  const go = (i: number) => {
    setActive(i);
  };

  const progress = active / (STEPS.length - 1);

  return (
    <div
      ref={rootRef}
      className={styles.root}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Route with the truck */}
      <div
        className={styles.track}
        style={{ ["--p" as string]: progress } as React.CSSProperties}
        aria-hidden="true"
      >
        <div className={styles.road}></div>
        <div className={styles.roadFill}></div>
        {STEPS.map((s, i) => (
          <span
            key={s.title}
            className={`${styles.pin} ${i <= active ? styles.pinDone : ""} ${
              i === active ? styles.pinActive : ""
            }`}
            style={{ ["--i" as string]: i / (STEPS.length - 1) } as React.CSSProperties}
          >
            {i + 1}
          </span>
        ))}
        <div className={styles.truck}>
          <Truck key={active} moving />
        </div>
      </div>

      <div className={styles.body}>
        {/* Steps */}
        <ol className={styles.list}>
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <button
                type="button"
                className={`${styles.item} ${i === active ? styles.itemActive : ""}`}
                onClick={() => go(i)}
                aria-current={i === active ? "step" : undefined}
              >
                <span className={styles.itemNum}>{i + 1}</span>
                <span className={styles.itemText}>
                  <span className={styles.itemTag}>{s.tag}</span>
                  <span className={styles.itemTitle}>{s.title}</span>
                  <span className={styles.itemDesc}>{s.text}</span>
                </span>
                {i === active && running && (
                  <span
                    key={`bar-${active}`}
                    className={styles.itemBar}
                    style={{ animationDuration: `${STEP_MS}ms` }}
                  ></span>
                )}
              </button>
            </li>
          ))}
        </ol>

        {/* Animated scene for the active step */}
        <div className={styles.stage} aria-live="off">
          <div key={active} className={styles.stageInner}>
            <Scene step={active} />
          </div>
        </div>
      </div>

      <div className={styles.cta}>
        <a href="#join" className={`${styles.ctaBtn} st-button-txt`}>
          Start with step 1 <i className="ri-arrow-right-line"></i>
        </a>
        <span className={styles.ctaNote}>Free to join. Nothing to sign today.</span>
      </div>
    </div>
  );
}
