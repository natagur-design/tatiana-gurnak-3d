import { getTranslations } from "next-intl/server";
import styles from "./BackToTop.module.css";

// A round button in the corner. It starts hidden; PageMotion shows it from the
// Projects section on.
export default async function BackToTop() {
  const t = await getTranslations("footer");

  return (
    <a href="#" className={styles.button} data-to-top data-shown="false" aria-label={t("top")}>
      <span aria-hidden="true">↑</span>
    </a>
  );
}
