import { Link } from "react-router-dom";
import { Hammer } from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";

export default function ComingSoon() {
  const { t } = useLang();
  return (
    <section className="container-x grid min-h-[50vh] place-items-center py-20 text-center">
      <div>
        <Hammer className="mx-auto mb-4 text-gold" size={40} />
        <h1 className="text-3xl">{t("soon.title")}</h1>
        <p className="mx-auto mt-3 max-w-md text-ink/75">{t("soon.body")}</p>
        <Link to="/" className="btn-primary mt-6">{t("soon.back")}</Link>
      </div>
    </section>
  );
}
