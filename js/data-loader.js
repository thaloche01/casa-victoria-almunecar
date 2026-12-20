/* ============================================================================
 *  CASA VICTORIA — Chargeur dynamique de tarifs-et-infos.txt, avis.txt
 *  et optionnellement Google Sheets (CSV publié)
 *  Inclut des données de secours pour fonctionner même en ouverture locale file://
 * ============================================================================ */

window.CASA_DATA = (() => {
  const FALLBACK_CONFIG = {
    Disponibilite_FR: "Disponible à partir du 3 octobre 2026 · Location semaine, quinzaine ou au mois hors saison",
    Disponibilite_EN: "Available from October 3, 2026 · Weekly, fortnightly, or monthly off-season stays",
    Disponibilite_ES: "Disponible a partir del 3 de octubre de 2026 · Estancias por semana, quincena o mes fuera de temporada",
    Tarif_BasseSaison: "950 € / semaine",
    Tarif_MoyenneSaison: "1 350 € / semaine",
    Tarif_HauteSaison: "1 800 € / semaine",
    Tarif_HorsSaisonMois: "Sur demande (tarif doux)",
    Tarif_SpaChauffeHiver: "10 € / jour (option hiver)",
    Tarif_Note_FR: "Ces tarifs sont indicatifs. Contactez Nathalie pour connaître le prix de votre séjour en direct.",
    Tarif_Note_EN: "These rates are a guide. Contact Nathalie for a direct booking quote for your dates.",
    Tarif_Note_ES: "Estas tarifas son orientativas. Consulta con Nathalie el precio de la reserva directa para tus fechas.",
    Note_Airbnb: "4,64",
    Nombre_Avis_Logement: "11",
    Nombre_Avis_Hote_Total: "61",
    Annees_Hote: "10",
    Taux_Reponse: "100 %",
    Licence_Touristique: "VUT/GR/10835",
    Email_Contact: "",
    WhatsApp_Numero: "",
    Lien_Airbnb: "https://www.airbnb.fr/rooms/1208091919892759398",
    Lien_Facebook: "https://www.facebook.com/marketplace/item/1833151204762737/",
    Video_YouTube_ID: "WfSE2UolMQs",
    GoogleSheet_Avis_CSV: "",
    Formspree_URL: "https://formspree.io/f/xjyragzd"
  };

  const FALLBACK_REVIEWS = [
    {
      nom: "Pedro",
      date: "Octobre 2026",
      note: 5,
      source: "Airbnb",
      texte: "La maison est confortable, chaleureuse grâce à sa construction en bois, avec la climatisation dans les chambres. Les lits sont très confortables. La maison annexe est idéale pour vivre à l'extérieur, avec des vues exceptionnelles et un jacuzzi majestueux. Nathalie et Fran ont été très attentifs et flexibles sur les horaires. Il faut monter un peu pour avoir ces vues, mais ça en vaut vraiment la peine. Nous reviendrons à coup sûr !"
    },
    {
      nom: "Aymen",
      date: "Juillet 2026",
      note: 5,
      source: "Airbnb",
      texte: "Étant les premiers avec mon groupe d'amis à séjourner après les travaux, nous avons été agréablement surpris de découvrir la superbe véranda et cuisine extérieure. La Casa Victoria est une douceur à vivre, avec sa vue imprenable et ses commodités où tout est fait pour vous faire sentir chez vous. C'est probablement l'un des meilleurs endroits où j'ai passé des vacances."
    },
    {
      nom: "Thomas",
      date: "Janvier 2026",
      note: 5,
      source: "Airbnb",
      texte: "Chalet sur la montagne avec une vue fantastique et un grand spa de nage. Nouveaux lits avec de très bons matelas, salle de bains rénovée. La propriété est entièrement clôturée et était parfaite pour nos chiens. Nathalie investit beaucoup dans la maison et l'équipement. Nous avions tout ce dont nous avions besoin, nous avons passé un excellent séjour."
    },
    {
      nom: "Ludwyn",
      date: "Octobre 2025",
      note: 5,
      source: "Airbnb",
      texte: "L'emplacement est tout simplement magnifique ! La maison est spacieuse avec 3 chambres et pleine de charme. À l'extérieur, une belle grande terrasse avec de beaux espaces ombragés pour le petit déjeuner et le dîner. Le spa de nage / jacuzzi est TOP ! Et la vue... waouh, waouh, waouh ! Je recommande !"
    },
    {
      nom: "Miriam",
      date: "Août 2025",
      note: 5,
      source: "Airbnb",
      texte: "Nous avons passé 10 jours dans la maison, elle a tout ce dont vous pourriez avoir besoin. L'accès monte un peu mais cela vaut largement la peine pour les vues qui sont magnifiques ! Le jacuzzi est un vrai plus, et la terrasse dispose de plusieurs zones ombragées pour manger et se détendre. Cela vaut vraiment le détour !"
    },
    {
      nom: "Ghalib",
      date: "Août 2025",
      note: 5,
      source: "Airbnb",
      texte: "Maison avec une très belle vue sur la mer qui domine toute la côte, tranquillité absolue, spa jacuzzi assez grand avec éclairage nocturne et tout l'équipement nécessaire pour passer de super vacances."
    },
    {
      nom: "María Gema",
      date: "Août 2024",
      note: 5,
      source: "Airbnb",
      texte: "Nathalie est charmante et la maison est magnifique. Plusieurs plages à l'eau transparente se trouvent à proximité pour le snorkeling. Le matin on voit le lever du soleil sur la mer au chant des oiseaux, le soir le coucher du soleil sur la montagne, et la nuit sans pollution lumineuse on admire un ciel rempli d'étoiles ! Une semaine merveilleuse, nous reviendrons c'est sûr."
    },
    {
      nom: "Angel Luis",
      date: "Août 2024",
      note: 5,
      source: "Airbnb",
      texte: "Chalet en bois et endroit spectaculaire pour se déconnecter et se détendre. Belle vue sur la mer et la montagne et tranquillité assurée. Maison confortable avec tout ce qu'une famille peut souhaiter en vacances. La communication avec Nathalie est excellente, toujours à l'écoute. Nous reviendrons sans hésiter."
    },
    {
      nom: "Daniela",
      date: "Septembre 2025",
      note: 5,
      source: "Airbnb",
      texte: "Séjour fantastique et hôtesse très attentionnée. Un vrai petit coin de paradis au calme au-dessus d'Almuñécar."
    },
    {
      nom: "Ana",
      date: "Août 2025",
      note: 5,
      source: "Airbnb",
      texte: "Quelques jours de vacances parfaits dans un cadre très calme et reposant. L'hôtesse est très attentive à tout moment, je recommande chaleureusement !"
    }
  ];

  function parseKeyValueTxt(raw) {
    const out = {};
    if (!raw) return out;
    const lines = raw.replace(/\r\n/g, "\n").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf(":");
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      if (key) out[key] = val;
    }
    return out;
  }

  function parseReviewsTxt(raw) {
    if (!raw) return [];
    const cleaned = raw
      .replace(/\r\n/g, "\n")
      .split("\n")
      .filter((line) => !line.trim().startsWith("#"))
      .join("\n");

    const blocks = cleaned.split(/\n\s*---+\s*\n/);
    const reviews = [];

    for (const block of blocks) {
      const lines = block.split("\n");
      const entry = { nom: "", date: "", note: 5, source: "Airbnb", texte: "" };
      let currentKey = null;

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;
        const match = line.match(/^(nom|auteur|name|date|note|rating|source|texte|commentaire|text|avis)\s*:\s*(.*)$/i);
        if (match) {
          const k = match[1].toLowerCase();
          const v = match[2].trim();
          if (k === "nom" || k === "auteur" || k === "name") {
            entry.nom = v;
            currentKey = "nom";
          } else if (k === "date") {
            entry.date = v;
            currentKey = "date";
          } else if (k === "note" || k === "rating") {
            const parsed = parseFloat(v.replace(",", "."));
            entry.note = Number.isFinite(parsed) ? Math.max(1, Math.min(5, parsed)) : 5;
            currentKey = "note";
          } else if (k === "source") {
            entry.source = v || "Airbnb";
            currentKey = "source";
          } else {
            entry.texte = v;
            currentKey = "texte";
          }
        } else if (currentKey === "texte") {
          entry.texte += (entry.texte ? " " : "") + line;
        }
      }

      if (entry.nom && entry.texte) {
        reviews.push(entry);
      }
    }
    return reviews;
  }

  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(field.trim());
          field = "";
        } else if (ch === "\n") {
          row.push(field.trim());
          if (row.some((cell) => cell !== "")) rows.push(row);
          row = [];
          field = "";
        } else if (ch !== "\r") {
          field += ch;
        }
      }
    }
    row.push(field.trim());
    if (row.some((cell) => cell !== "")) rows.push(row);
    return rows;
  }

  function parseReviewsCSV(csvText) {
    const rows = parseCSV(csvText);
    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
    const findCol = (names) => headers.findIndex((h) => names.some((n) => h.includes(n)));

    const iNom = findCol(["nom", "name", "auteur", "voyageur"]);
    const iDate = findCol(["date", "mois", "sejour"]);
    const iNote = findCol(["note", "etoile", "star", "rating"]);
    const iSource = findCol(["source", "plateforme"]);
    const iTexte = findCol(["texte", "avis", "commentaire", "review", "text"]);

    if (iNom === -1 || iTexte === -1) return [];

    const out = [];
    for (let r = 1; r < rows.length; r++) {
      const cells = rows[r];
      const nom = (cells[iNom] || "").trim();
      const texte = (cells[iTexte] || "").trim();
      if (!nom || !texte) continue;
      const rawNote = iNote >= 0 ? parseFloat((cells[iNote] || "5").replace(",", ".")) : 5;
      out.push({
        nom,
        date: iDate >= 0 ? (cells[iDate] || "").trim() : "",
        note: Number.isFinite(rawNote) ? Math.max(1, Math.min(5, rawNote)) : 5,
        source: iSource >= 0 && cells[iSource] ? cells[iSource].trim() : "Airbnb",
        texte
      });
    }
    return out;
  }

  async function safeFetchText(url) {
    try {
      const sep = url.includes("?") ? "&" : "?";
      const res = await fetch(`${url}${sep}v=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return null;
      return await res.text();
    } catch {
      return null;
    }
  }

  async function loadAll() {
    let config = { ...FALLBACK_CONFIG };
    let reviews = [...FALLBACK_REVIEWS];
    let reviewsSource = "embedded";

    // Only attempt relative fetch over http/https (avoids noisy file:// CORS errors)
    if (window.location.protocol !== "file:") {
      const cfgRaw = await safeFetchText("tarifs-et-infos.txt");
      if (cfgRaw) {
        const parsedCfg = parseKeyValueTxt(cfgRaw);
        config = { ...config, ...parsedCfg };
      }

      // 1. Optional Google Sheets CSV takes precedence if configured
      if (config.GoogleSheet_Avis_CSV) {
        const sheetRaw = await safeFetchText(config.GoogleSheet_Avis_CSV);
        const sheetReviews = sheetRaw ? parseReviewsCSV(sheetRaw) : [];
        if (sheetReviews.length > 0) {
          reviews = sheetReviews;
          reviewsSource = "google-sheets";
        }
      }

      // 2. Otherwise load easy-to-edit avis.txt on GitHub / server
      if (reviewsSource === "embedded") {
        const avisRaw = await safeFetchText("avis.txt");
        const parsedReviews = avisRaw ? parseReviewsTxt(avisRaw) : [];
        if (parsedReviews.length > 0) {
          reviews = parsedReviews;
          reviewsSource = "avis.txt";
        }
      }
    }

    return { config, reviews, reviewsSource };
  }

  return { loadAll, FALLBACK_CONFIG, FALLBACK_REVIEWS };
})();
