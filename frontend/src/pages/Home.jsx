import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ArrowRight, Quote, CheckCircle2, ShieldCheck, ClipboardCheck, Gift, ExternalLink,
  Wheat, GraduationCap, Hammer, Home as HomeIcon, Store, Flower2,
} from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";
import { categories, groupKeys } from "../data/schemes.js";
import { api } from "../services/api.js";
import { useApi } from "../lib/useApi.js";
import { styleFor } from "../lib/catStyle.js";
import SchemeCard from "../components/SchemeCard.jsx";
import Counter from "../components/Counter.jsx";
import Status, { CardSkeletons } from "../components/Status.jsx";
import Reveal from "../components/Reveal.jsx";
import HeroArt from "../components/HeroArt.jsx";

const groupIcon = { farmer: Wheat, student: GraduationCap, worker: Hammer, woman: Flower2, family: HomeIcon, entrepreneur: Store };
const stepIcons = [Search, ClipboardCheck, Gift, ExternalLink];
const sampleStats = [{ key: "schemes", to: 0 }, { key: "citizens", to: 12500, suffix: "+" }, { key: "categories", to: categories.length }, { key: "opportunities", to: 340, suffix: "+" }];
const testimonials = [
  { en: "I found the farming scheme in two minutes and saw what papers I need.", hi: "मुझे खेती की योजना दो मिनट में मिल गई और कागज़ों की जानकारी भी।", who: { en: "Sample farmer", hi: "नमूना किसान" } },
  { en: "The Hindi is simple. My mother could read it on her phone.", hi: "हिंदी बहुत सरल है। मेरी माँ फ़ोन पर आसानी से पढ़ सकीं।", who: { en: "Sample student", hi: "नमूना विद्यार्थी" } },
  { en: "It sent me to the official site, so I knew it was safe.", hi: "इसने मुझे सरकारी वेबसाइट पर भेजा, इसलिए भरोसा हुआ।", who: { en: "Sample shop owner", hi: "नमूना दुकानदार" } },
];

function Finder() {
  const { t, lang } = useLang();
  const [g, setG] = useState("farmer");
  const r = useApi(`/schemes?group=${g}&page_size=3`);
  return (
    <section className="container-x pt-16">
      <Reveal>
        <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl sm:text-3xl">{t("home.finderTitle")}</h2>
          <p className="mt-1 text-ink/70">{t("home.finderSub")}</p>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={t("home.finderTitle")}>
            {groupKeys.map((k) => {
              const Icon = groupIcon[k];
              const on = g === k;
              return (
                <button key={k} onClick={() => setG(k)} aria-pressed={on}
                  className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 font-semibold transition-all ${on ? "border-forest bg-forest text-white shadow-soft" : "border-forest/20 text-forest hover:border-forest/50 hover:bg-forest/5"}`}>
                  <Icon size={18} /> {t(`explore.groups.${k}`)}
                </button>
              );
            })}
          </div>
          <div className="mt-6 min-h-[9rem]">
            <AnimatePresence mode="wait">
              <motion.div key={g} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                {r.loading ? <CardSkeletons n={3} /> : r.error ? <p role="alert" className="text-red-800">{r.error}</p> : (
                  <div className="grid gap-3 md:grid-cols-3">
                    {r.data.items.map((s) => {
                      const st = styleFor(s.category); const Icon = st.icon;
                      return (
                        <Link key={s.id} to={`/schemes/${s.id}`} className="group flex gap-3 rounded-2xl border border-forest/10 p-4 transition-all hover:-translate-y-1 hover:border-emerald hover:shadow-soft">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white" style={{ background: `linear-gradient(135deg, ${st.from}, ${st.to})` }}><Icon size={22} /></span>
                          <span><span className="block font-semibold leading-snug text-forest">{s.name[lang]}</span><span className="mt-1 block text-sm text-ink/70">{s.benefits[lang]}</span></span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <Link to={`/schemes?group=${g}`} className="mt-4 inline-flex items-center gap-1 font-semibold text-forest underline">{t("home.seeAllFor")} {t(`explore.groups.${g}`)} <ArrowRight size={16} /></Link>
        </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  const { t, lang } = useLang();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [ph, setPh] = useState(0);
  const [feat, setFeat] = useState({ items: [], total: 0, loading: true, error: "" });
  const placeholders = t("home.placeholders");

  const loadFeat = () => {
    setFeat((x) => ({ ...x, loading: true, error: "" }));
    api("/schemes?page_size=6", { auth: false })
      .then((d) => setFeat({ items: d.items, total: d.total, loading: false, error: "" }))
      .catch((e) => setFeat({ items: [], total: 0, loading: false, error: e.message }));
  };
  useEffect(loadFeat, []);
  useEffect(() => { document.title = "Jagriti – Empowering Rural Communities"; }, []);
  useEffect(() => { const id = setInterval(() => setPh((p) => (p + 1) % placeholders.length), 2600); return () => clearInterval(id); }, [placeholders.length]);

  const submit = (e) => { e.preventDefault(); nav(`/schemes${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`); };
  const words = t("hero.title").split(" ");

  return (
    <>
      {/* Hero */}
      <section className="hero-bg relative overflow-hidden">
        <div className="dots absolute inset-0" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
          <div>
            <h1 className="text-4xl leading-[1.15] !text-white sm:text-5xl lg:text-[3.4rem]" aria-label={t("hero.title")}>
              {words.map((w, i) => (
                <motion.span key={`${lang}-${i}`} aria-hidden="true" className="mr-[0.25em] inline-block"
                  initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 + i * 0.07 }}>{w}</motion.span>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.5 }} className="mt-5 max-w-xl text-lg text-white/85">{t("hero.sub")}</motion.p>
            <motion.form onSubmit={submit} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.5 }}
              className="mt-7 flex max-w-xl overflow-hidden rounded-full bg-white p-1.5 shadow-[0_12px_40px_-12px_rgba(0,0,0,.5)] focus-within:ring-4 focus-within:ring-gold/60">
              <label htmlFor="hero-search" className="sr-only">{t("hero.search")}</label>
              <Search className="ml-3 mt-3 shrink-0 text-forest/60" size={20} />
              <input id="hero-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholders[ph]} className="min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-ink/45" />
              <button className="btn-gold !px-5 !py-2.5">{t("hero.search")}</button>
            </motion.form>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.5 }} className="mt-4 flex flex-wrap items-center gap-2 text-sm text-white/80">
              <span>{t("home.popular")}</span>
              {t("home.chips").map(([label, term]) => (
                <Link key={term} to={`/schemes?q=${term}`} className="rounded-full bg-white/10 px-3 py-1 font-semibold text-white transition-colors hover:bg-white/25">{label}</Link>
              ))}
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.5 }} className="mt-6 flex flex-wrap gap-3">
              <Link to="/schemes" className="btn-gold">{t("hero.explore")} <ArrowRight size={18} /></Link>
              <a href="#how" className="btn border-2 border-white/40 text-white hover:bg-white/10">{t("hero.learn")}</a>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative mx-auto w-full max-w-lg">
            <div className="aspect-[30/22] overflow-hidden rounded-[2rem] border-4 border-white/20 shadow-[0_30px_60px_-20px_rgba(0,0,0,.55)]"><HeroArt /></div>
            {[["PM-KISAN", "-left-3 top-8 sm:-left-8", 0], ["Ayushman Bharat", "-right-3 top-1/2 sm:-right-8", 1.2], ["Scholarships", "bottom-6 left-4 sm:-left-4", 2.1]].map(([label, pos, d]) => (
              <motion.div key={label} animate={{ y: [0, -9, 0] }} transition={{ duration: 4, repeat: Infinity, delay: d, ease: "easeInOut" }}
                className={`absolute ${pos} flex items-center gap-2 rounded-2xl bg-white/95 px-3 py-2 text-sm font-semibold text-forest shadow-soft`}>
                <CheckCircle2 size={16} className="text-emerald" /> {label}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="container-x relative z-10 -mt-8">
        <Reveal>
          <div className="grid grid-cols-2 gap-4 rounded-2xl bg-white p-6 shadow-soft md:grid-cols-4">
            {sampleStats.map((s) => (
              <div key={s.key} className="text-center">
                <div className="font-display text-3xl text-forest sm:text-4xl"><Counter to={s.key === "schemes" ? feat.total : s.to} suffix={s.suffix} /></div>
                <div className="mt-1 text-sm font-semibold text-ink/70">{t(`stats.${s.key}`)}</div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-xs text-ink/55">{t("stats.note")}</p>
        </Reveal>
      </section>

      <Finder />

      {/* Categories */}
      <section className="container-x pt-16">
        <Reveal><h2 className="text-3xl">{t("cat.title")}</h2><p className="mt-1 text-ink/70">{t("cat.sub")}</p></Reveal>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.map((c, i) => {
            const st = styleFor(c.key); const Icon = st.icon;
            return (
              <Reveal key={c.key} delay={i * 0.05} y={18}>
                <Link to={`/schemes?category=${c.key}`} className="group flex h-full flex-col items-start gap-3 rounded-2xl border border-forest/10 bg-white p-4 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_34px_-16px_rgba(20,83,45,.5)]">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl text-white transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" style={{ background: `linear-gradient(135deg, ${st.from}, ${st.to})` }}><Icon size={24} /></span>
                  <span className="flex w-full items-center justify-between font-semibold leading-tight text-forest">{t(`cat.${c.key}`)} <ArrowRight size={16} className="opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" /></span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Featured */}
      <section className="container-x pt-16">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-3xl">{t("featured.title")}</h2><p className="mt-1 max-w-2xl text-ink/70">{t("featured.sub")}</p></div>
            <Link to="/schemes" className="btn-ghost !py-2">{t("featured.all")} <ArrowRight size={16} /></Link>
          </div>
        </Reveal>
        <Status cards loading={feat.loading} error={feat.error} onRetry={loadFeat}>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {feat.items.map((s, i) => <Reveal key={s.id} delay={(i % 3) * 0.08}><SchemeCard scheme={s} /></Reveal>)}
          </div>
        </Status>
      </section>

      {/* How it works */}
      <section id="how" className="container-x scroll-mt-20 pt-16">
        <Reveal><h2 className="text-3xl">{t("how.title")}</h2><p className="mt-1 text-ink/70">{t("home.howSub")}</p></Reveal>
        <div role="list" className="relative mt-8 grid gap-6 md:grid-cols-4">
          <motion.span aria-hidden="true" className="absolute left-[12%] right-[12%] top-7 hidden h-1 origin-left rounded bg-gradient-to-r from-gold via-emerald to-forest md:block"
            initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: "easeOut" }} />
          {t("how.steps").map(([title, body], i) => {
            const Icon = stepIcons[i];
            return (
              <Reveal key={i} delay={i * 0.12}>
                <div role="listitem" className="relative flex h-full flex-col items-center rounded-2xl border border-forest/10 bg-white p-5 text-center">
                  <span className="relative grid h-14 w-14 place-items-center rounded-full bg-forest text-gold ring-4 ring-paper"><Icon size={24} /><span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-gold text-sm font-bold text-forest">{i + 1}</span></span>
                  <h3 className="mt-3 text-lg">{title}</h3>
                  <p className="mt-1 text-sm text-ink/75">{body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-5 flex items-center justify-center gap-2 text-sm text-ink/70"><ShieldCheck size={18} className="text-emerald" /> {t("home.official")}</p>
      </section>

      {/* Why */}
      <section className="container-x pt-16">
        <Reveal>
          <div className="rounded-3xl bg-emerald/10 p-6 sm:p-10">
            <h2 className="text-3xl">{t("why.title")}</h2>
            <ul className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {t("why.items").map(([title, body]) => (
                <li key={title} className="flex gap-3"><CheckCircle2 className="mt-1 shrink-0 text-emerald" size={22} /><div><p className="font-semibold text-forest">{title}</p><p className="text-sm text-ink/75">{body}</p></div></li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* Testimonials (sample) */}
      <section className="container-x pt-16">
        <Reveal><h2 className="text-3xl">{t("testi.title")}</h2><p className="mt-1 text-sm text-ink/60">{t("testi.note")}</p></Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {testimonials.map((x, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <figure className="h-full rounded-2xl border border-forest/10 bg-white p-6 transition-shadow hover:shadow-soft">
                <Quote className="text-gold" size={26} />
                <blockquote className="mt-2 text-[15px]">{x[lang]}</blockquote>
                <figcaption className="mt-3 text-sm font-semibold text-forest">{x.who[lang]}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="container-x pt-16">
        <Reveal>
          <div className="hero-bg relative overflow-hidden rounded-3xl p-8 text-center sm:p-12">
            <div className="dots absolute inset-0" aria-hidden="true" />
            <span className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/30" aria-hidden="true" />
            <span className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-emerald/30" aria-hidden="true" />
            <div className="relative">
              <h2 className="text-3xl !text-white sm:text-4xl">{t("home.ctaTitle")}</h2>
              <p className="mx-auto mt-2 max-w-xl text-white/85">{t("home.ctaBody")}</p>
              <Link to="/eligibility" className="btn-gold mt-6">{t("home.ctaBtn")} <ArrowRight size={18} /></Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
