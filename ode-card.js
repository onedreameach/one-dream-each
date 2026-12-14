/*
 * OneDreamEach — shared Dream Card renderer (v1)
 * One cosmic card design for the whole site:
 * home preview, dream pages, wall and downloads.
 *
 *   ODECard.canvas(data)              -> Promise<HTMLCanvasElement> (1024x1536)
 *   ODECard.draw(targetCanvas, data)  -> Promise<HTMLCanvasElement>
 *   ODECard.blob(data)                -> Promise<Blob>
 *
 * data = { dream_number, dream_text, nickname, country, instagram, tiktok }
 */
(function () {
  "use strict";

    const COUNTRY_CODES = {
      "afghanistan":"AF",
      "albania":"AL",
      "algeria":"DZ",
      "andorra":"AD",
      "angola":"AO",
      "argentina":"AR",
      "armenia":"AM",
      "australia":"AU",
      "austria":"AT",
      "azerbaijan":"AZ",
      "bahamas":"BS",
      "bahrain":"BH",
      "bangladesh":"BD",
      "barbados":"BB",
      "belarus":"BY",
      "belgium":"BE",
      "belize":"BZ",
      "benin":"BJ",
      "bhutan":"BT",
      "bolivia":"BO",
      "bosnia and herzegovina":"BA",
      "botswana":"BW",
      "brazil":"BR",
      "brunei":"BN",
      "bulgaria":"BG",
      "burkina faso":"BF",
      "burundi":"BI",
      "cambodia":"KH",
      "cameroon":"CM",
      "canada":"CA",
      "cape verde":"CV",
      "central african republic":"CF",
      "chad":"TD",
      "chile":"CL",
      "china":"CN",
      "colombia":"CO",
      "comoros":"KM",
      "congo":"CG",
      "costa rica":"CR",
      "croatia":"HR",
      "cuba":"CU",
      "cyprus":"CY",
      "czech republic":"CZ",
      "czechia":"CZ",
      "denmark":"DK",
      "dominican republic":"DO",
      "ecuador":"EC",
      "egypt":"EG",
      "el salvador":"SV",
      "estonia":"EE",
      "ethiopia":"ET",
      "fiji":"FJ",
      "finland":"FI",
      "france":"FR",
      "gabon":"GA",
      "gambia":"GM",
      "georgia":"GE",
      "germany":"DE",
      "ghana":"GH",
      "greece":"GR",
      "guatemala":"GT",
      "guinea":"GN",
      "guyana":"GY",
      "haiti":"HT",
      "honduras":"HN",
      "hungary":"HU",
      "iceland":"IS",
      "india":"IN",
      "indonesia":"ID",
      "iran":"IR",
      "iraq":"IQ",
      "ireland":"IE",
      "israel":"IL",
      "italy":"IT",
      "ivory coast":"CI",
      "jamaica":"JM",
      "japan":"JP",
      "jordan":"JO",
      "kazakhstan":"KZ",
      "kenya":"KE",
      "kuwait":"KW",
      "kyrgyzstan":"KG",
      "laos":"LA",
      "latvia":"LV",
      "lebanon":"LB",
      "libya":"LY",
      "liechtenstein":"LI",
      "lithuania":"LT",
      "luxembourg":"LU",
      "madagascar":"MG",
      "malaysia":"MY",
      "maldives":"MV",
      "mali":"ML",
      "malta":"MT",
      "mauritania":"MR",
      "mauritius":"MU",
      "mexico":"MX",
      "moldova":"MD",
      "monaco":"MC",
      "mongolia":"MN",
      "montenegro":"ME",
      "morocco":"MA",
      "mozambique":"MZ",
      "myanmar":"MM",
      "namibia":"NA",
      "nepal":"NP",
      "netherlands":"NL",
      "new zealand":"NZ",
      "nicaragua":"NI",
      "niger":"NE",
      "nigeria":"NG",
      "north korea":"KP",
      "north macedonia":"MK",
      "norway":"NO",
      "oman":"OM",
      "pakistan":"PK",
      "panama":"PA",
      "paraguay":"PY",
      "peru":"PE",
      "philippines":"PH",
      "poland":"PL",
      "portugal":"PT",
      "qatar":"QA",
      "romania":"RO",
      "russia":"RU",
      "rwanda":"RW",
      "san marino":"SM",
      "saudi arabia":"SA",
      "senegal":"SN",
      "serbia":"RS",
      "singapore":"SG",
      "slovakia":"SK",
      "slovenia":"SI",
      "somalia":"SO",
      "south africa":"ZA",
      "south korea":"KR",
      "spain":"ES",
      "sri lanka":"LK",
      "sudan":"SD",
      "suriname":"SR",
      "sweden":"SE",
      "switzerland":"CH",
      "syria":"SY",
      "taiwan":"TW",
      "tajikistan":"TJ",
      "tanzania":"TZ",
      "thailand":"TH",
      "togo":"TG",
      "tunisia":"TN",
      "turkey":"TR",
      "turkmenistan":"TM",
      "uganda":"UG",
      "ukraine":"UA",
      "united arab emirates":"AE",
      "united kingdom":"GB",
      "uk":"GB",
      "united states":"US",
      "united states of america":"US",
      "usa":"US",
      "uruguay":"UY",
      "uzbekistan":"UZ",
      "vatican city":"VA",
      "venezuela":"VE",
      "vietnam":"VN",
      "yemen":"YE",
      "zambia":"ZM",
      "zimbabwe":"ZW"
    };

    function getCountryCode(country) {
      return COUNTRY_CODES[
        String(country || "")
          .trim()
          .toLowerCase()
      ] || "";
    }

    const CARD_GOLD = "#F6C64B";
    const CARD_CYAN = "#22E4EE";
    const CARD_WHITE = "#FFFFFF";
    const CARD_SOFT = "#D7E5E9";

    const CARD_GOLD_WORDS = new Set([
      "dream","dreams","courage","freedom","future","success",
      "hope","believe","change","purpose","goal","goals"
    ]);

    const CARD_CYAN_WORDS = new Set([
      "life","world","love","peace","family","home","travel",
      "happy","happiness","heart","heal","healing"
    ]);

    function normalizeStorySocial(value) {
      if (!value) return "";

      const clean = String(value)
        .trim()
        .replace(/^https?:\/\//i, "")
        .replace(/^www\./i, "")
        .replace(/^instagram\.com\//i, "")
        .replace(/^tiktok\.com\/@?/i, "")
        .replace(/^@+/, "")
        .split(/[?#]/)[0]
        .replace(/\/$/, "")
        .trim();

      return clean ? "@" + clean.slice(0, 30) : "";
    }

    function getStoryTypography(length) {
      if (length <= 45) return { size: 78, lineHeight: 84 };
      if (length <= 80) return { size: 70, lineHeight: 76 };
      if (length <= 120) return { size: 61, lineHeight: 68 };
      if (length <= 165) return { size: 54, lineHeight: 61 };
      if (length <= 210) return { size: 49, lineHeight: 56 };
      if (length <= 250) return { size: 46, lineHeight: 53 };
      return { size: 42, lineHeight: 49 };
    }

    function loadStoryImage(src) {
      return new Promise(function(resolve, reject) {
        const image = new Image();
        image.onload = function() { resolve(image); };
        image.onerror = function() {
          reject(new Error("Unable to load Story Card asset: " + src));
        };
        image.crossOrigin = "anonymous";
        image.src = src;
      });
    }

    async function loadStoryFonts() {
      if (!document.fonts || typeof FontFace === "undefined") return;

      const fonts = [
        new FontFace(
          "ODEAnton",
          "url(/anton.ttf)",
          { style: "normal", weight: "400" }
        ),
        new FontFace(
          "ODEPoster",
          "url(/barlow-condensed-extrabold-italic.ttf)",
          { style: "italic", weight: "800" }
        )
      ];

      await Promise.all(
        fonts.map(async function(font) {
          try {
            const loaded = await font.load();
            document.fonts.add(loaded);
          } catch (error) {
            console.warn("Story Card font fallback:", error);
          }
        })
      );
    }

    function drawLetterSpacedText(ctx, text, x, y, spacing, align) {
      const chars = Array.from(String(text));
      const widths = chars.map(function(char) {
        /* italic I / 1 / l overhang: give them a little extra room */
        const extra = /[I1l]/.test(char) ? 5 : 0;
        return ctx.measureText(char).width + extra;
      });

      const total =
        widths.reduce(function(sum, width) { return sum + width; }, 0) +
        Math.max(0, chars.length - 1) * spacing;

      let cursor = x;
      if (align === "center") cursor = x - total / 2;
      else if (align === "right") cursor = x - total;

      chars.forEach(function(char, index) {
        ctx.fillText(char, cursor, y);
        cursor += widths[index] + spacing;
      });
    }

    function cardWordColor(word) {
      const normalized = String(word)
        .toLowerCase()
        .replace(/[^a-zà-ÿ]/gi, "");

      if (CARD_GOLD_WORDS.has(normalized)) return CARD_GOLD;
      if (CARD_CYAN_WORDS.has(normalized)) return CARD_CYAN;
      return CARD_WHITE;
    }

    function buildStoryLines(ctx, text, maxWidth) {
      const words = String(text || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);

      const lines = [];
      let line = [];
      let width = 0;
      const gap = ctx.measureText(" ").width;

      words.forEach(function(word) {
        const wordWidth = ctx.measureText(word).width;
        const nextWidth =
          line.length
            ? width + gap + wordWidth
            : wordWidth;

        if (line.length && nextWidth > maxWidth) {
          lines.push(line);
          line = [word];
          width = wordWidth;
        } else {
          line.push(word);
          width = nextWidth;
        }
      });

      if (line.length) lines.push(line);
      return lines;
    }

    function fitStoryTypography(ctx, text, maxWidth, maxHeight) {
      const clean = String(text || "").trim();
      let typography = getStoryTypography(clean.length);

      for (let size = typography.size; size >= 34; size -= 2) {
        const lineHeight = Math.round(size * 1.14);

        ctx.font =
          'italic 800 ' +
          size +
          'px "ODEPoster", Impact, sans-serif';

        const lines = buildStoryLines(ctx, clean, maxWidth);

        if (
          lines.length <= 8 &&
          lines.length * lineHeight <= maxHeight
        ) {
          return {
            size: size,
            lineHeight: lineHeight,
            lines: lines
          };
        }
      }

      ctx.font =
        'italic 800 34px "ODEPoster", Impact, sans-serif';

      return {
        size: 34,
        lineHeight: 39,
        lines: buildStoryLines(ctx, clean, maxWidth)
      };
    }

    function drawColoredDream(ctx, text) {
      const cleanText = String(text || "").trim();

      ctx.save();

      /*
       * VIRAL STORY AREA
       * Wider, larger, more alive — but still safe.
       */
      const left = 102;
      const maxWidth = 820;
      const areaTop = 430;
      const areaHeight = 500;

      const fitted =
        fitStoryTypography(
          ctx,
          cleanText,
          maxWidth,
          areaHeight - 52
        );

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";

      /*
       * Small hierarchy label.
       */
      ctx.font =
        'italic 800 22px "ODEPoster", Impact, sans-serif';
      ctx.fillStyle = CARD_GOLD;
      ctx.shadowColor = "rgba(255,183,0,.35)";
      ctx.shadowBlur = 12;
      drawLetterSpacedText(
        ctx,
        "THE DREAM",
        left,
        areaTop,
        5,
        "left"
      );

      /*
       * Dream text.
       */
      ctx.font =
        'italic 800 ' +
        fitted.size +
        'px "ODEPoster", Impact, sans-serif';

      const totalHeight =
        Math.max(1, fitted.lines.length) *
        fitted.lineHeight;

      let y =
        areaTop +
        54 +
        Math.max(
          0,
          ((areaHeight - 54) - totalHeight) / 2
        ) +
        fitted.size;

      fitted.lines.forEach(function(words) {
        const gap = ctx.measureText(" ").width;
        let x = left;

        words.forEach(function(word, index) {
          const color = cardWordColor(word);

          ctx.fillStyle = color;

          if (color === CARD_CYAN) {
            ctx.shadowColor = "rgba(34,228,238,.48)";
            ctx.shadowBlur = 14;
          } else if (color === CARD_GOLD) {
            ctx.shadowColor = "rgba(255,183,0,.40)";
            ctx.shadowBlur = 13;
          } else {
            ctx.shadowColor = "rgba(0,0,0,.82)";
            ctx.shadowBlur = 12;
          }

          ctx.shadowOffsetY = 3;

          ctx.fillText(
            word,
            x,
            y
          );

          x += ctx.measureText(word).width;

          if (index < words.length - 1) {
            x += gap;
          }
        });

        y += fitted.lineHeight;
      });

      ctx.restore();
    }

    /*
     * UNIQUE CONSTELLATION — every Dream number draws its own shape.
     * Seeded by the Dream number, so the same Dream always looks the same.
     */
    function odeSeededRandom(seed) {
      let a = seed | 0;
      return function() {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function drawDreamConstellation(ctx, dreamNumber) {
      const n = Math.max(1, parseInt(dreamNumber, 10) || 1);
      const rand = odeSeededRandom(n * 7919 + 13);

      const count = 9 + Math.floor(rand() * 5);
      const pts = [];

      for (let i = 0; i < count; i++) {
        pts.push({
          x: 95 + rand() * 834,
          y: 345 + rand() * 640,
          r: 3 + rand() * 5
        });
      }

      ctx.save();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      const line = ctx.createLinearGradient(95, 0, 929, 0);
      line.addColorStop(0, "rgba(246,198,75,.32)");
      line.addColorStop(1, "rgba(34,228,238,.32)");
      ctx.strokeStyle = line;
      ctx.lineWidth = 1.6;

      for (let i = 1; i < pts.length; i++) {
        let best = 0;
        let bestDist = Infinity;

        for (let j = 0; j < i; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < bestDist) { bestDist = d; best = j; }
        }

        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[best].x, pts[best].y);
        ctx.stroke();
      }

      pts.forEach(function(pt, index) {
        const warm = pt.x < 512;
        const color = warm ? "246,198,75" : "34,228,238";
        const glow = pt.r * (index === 0 ? 7 : 4);

        const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, glow);
        g.addColorStop(0, "rgba(255,255,255,.95)");
        g.addColorStop(0.22, "rgba(" + color + ",.55)");
        g.addColorStop(1, "rgba(" + color + ",0)");

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, glow, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    }

    function drawDreamPosition(ctx, dreamNumber) {
      const n = Math.max(1, parseInt(dreamNumber, 10) || 1);
      const barW = 380;
      const barX = 960 - barW;
      const barY = 334;
      const pos = Math.min(n / 1000000, 1);
      const dotX = barX + Math.max(6, barW * pos);

      ctx.save();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;

      ctx.fillStyle = "rgba(255,255,255,.16)";
      ctx.fillRect(barX, barY, barW, 4);

      const fill = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      fill.addColorStop(0, "#F6C64B");
      fill.addColorStop(1, "#22E4EE");
      ctx.fillStyle = fill;
      ctx.fillRect(barX, barY, Math.max(6, barW * pos), 4);

      ctx.shadowColor = "rgba(246,198,75,.9)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(dotX, barY + 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    async function buildStoryCardCanvas(cardData) {
      await loadStoryFonts();

      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1536;

      const ctx = canvas.getContext("2d", { alpha: false });

      if (!ctx) {
        throw new Error("Canvas is unavailable");
      }

      ctx.fillStyle = "#020507";
      ctx.fillRect(0, 0, 1024, 1536);

      const template = await loadStoryImage("/dream-card-template-v2.png");
      ctx.drawImage(template, 0, 0, 1024, 1536);

      drawDreamConstellation(ctx, cardData.dream_number);

      const padded = String(cardData.dream_number).padStart(6, "0");

      ctx.textAlign = "right";
      ctx.fillStyle = "#E8FCFF";
      ctx.font = 'italic 800 32px "ODEPoster", Impact, sans-serif';
      ctx.shadowColor = "rgba(34,228,238,.65)";
      ctx.shadowBlur = 15;

      drawLetterSpacedText(ctx, "DREAM", 960, 130, 10, "right");

      ctx.font = '400 132px "ODEAnton", Impact, sans-serif';
      ctx.fillStyle = CARD_WHITE;
      ctx.shadowColor = "rgba(34,228,238,.58)";
      ctx.shadowBlur = 25;
      ctx.fillText("#" + padded, 960, 255);

      ctx.font = 'italic 800 29px "ODEPoster", Impact, sans-serif';
      ctx.fillStyle = CARD_CYAN;
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      drawLetterSpacedText(
        ctx,
        Number(cardData.dream_number) <= 1000
          ? "ONE OF THE FIRST 1,000"
          : "ONE OF 1,000,000",
        960,
        307,
        4,
        "right"
      );

      drawDreamPosition(ctx, cardData.dream_number);

      drawColoredDream(ctx, cardData.dream_text || "");

      ctx.textAlign = "center";
      ctx.fillStyle = CARD_CYAN;
      ctx.font = 'italic 800 23px "ODEPoster", Impact, sans-serif';
      drawLetterSpacedText(ctx, "DREAMED BY", 512, 1058, 10, "center");

      const nickname = String(cardData.nickname || "Anonymous")
        .trim()
        .toUpperCase();

      const nicknameSize =
        nickname.length > 22 ? 48 :
        nickname.length > 15 ? 56 : 66;

      ctx.font =
        'italic 800 ' +
        nicknameSize +
        'px "ODEPoster", Impact, sans-serif';

      ctx.fillStyle = CARD_WHITE;
      ctx.shadowColor = "rgba(0,0,0,.9)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 4;
      ctx.fillText(nickname, 512, 1138, 680);

      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      const country = String(cardData.country || "World").trim();
      const countryCode =
        typeof getCountryCode === "function"
          ? getCountryCode(country)
          : "";

      ctx.font = 'italic 800 25px "ODEPoster", Impact, sans-serif';

      const countryLabel = country.toUpperCase();
      const countryWidth = ctx.measureText(countryLabel).width;
      const flagWidth = countryCode ? 46 : 0;
      const gap = countryCode ? 12 : 0;
      const countryTotal = flagWidth + gap + countryWidth;

      let countryX = 512 - countryTotal / 2;

      if (countryCode) {
        try {
          const flag = await loadStoryImage(
            "https://flagcdn.com/w160/" +
            countryCode.toLowerCase() +
            ".png"
          );

          ctx.save();

          if (ctx.roundRect) {
            ctx.beginPath();
            ctx.roundRect(countryX, 1171, 46, 30, 4);
            ctx.clip();
          }

          ctx.drawImage(flag, countryX, 1171, 46, 30);
          ctx.restore();

          countryX += 46 + gap;
        } catch (error) {
          console.warn("Story Card flag fallback:", error);
        }
      }

      ctx.textAlign = "left";
      ctx.fillStyle = CARD_SOFT;
      ctx.fillText(countryLabel, countryX, 1197);

      const instagram = normalizeStorySocial(cardData.instagram);
      const tiktok = normalizeStorySocial(cardData.tiktok);

      if (instagram || tiktok) {
        ctx.font = 'italic 800 19px "ODEPoster", Impact, sans-serif';

        const parts = [];

        if (instagram) {
          parts.push({ text: "IG " + instagram, color: CARD_CYAN });
        }

        if (instagram && tiktok) {
          parts.push({ text: " | ", color: "rgba(255,255,255,.35)" });
        }

        if (tiktok) {
          parts.push({ text: "TT " + tiktok, color: CARD_GOLD });
        }

        const widths = parts.map(function(part) {
          return ctx.measureText(part.text).width;
        });

        const total = widths.reduce(function(sum, value) {
          return sum + value;
        }, 0);

        let x = 512 - total / 2;
        ctx.textAlign = "left";

        parts.forEach(function(part, index) {
          ctx.fillStyle = part.color;
          ctx.fillText(part.text, x, 1245);
          x += widths[index];
        });
      }

      return canvas;
    }

  /*
   * STORY FORMAT (1080 x 1920, true 9:16 for TikTok / Reels / Stories).
   * The 1024 x 1536 card floats in a matching cosmic field, so nothing is
   * cropped and the card's own frame, logo and footer stay intact.
   */
  function composeStory(card, number) {
    const W = 1080, H = 1920;
    const out = document.createElement("canvas");
    out.width = W;
    out.height = H;
    const x = out.getContext("2d", { alpha: false });

    x.fillStyle = "#000000";
    x.fillRect(0, 0, W, H);

    let g = x.createRadialGradient(0, H * 0.78, 0, 0, H * 0.78, 760);
    g.addColorStop(0, "rgba(246,198,75,.025)");
    g.addColorStop(1, "rgba(246,198,75,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    g = x.createRadialGradient(W, H * 0.30, 0, W, H * 0.30, 760);
    g.addColorStop(0, "rgba(34,228,238,.025)");
    g.addColorStop(1, "rgba(34,228,238,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    const rand = odeSeededRandom((parseInt(number, 10) || 1) * 104729 + 7);
    for (let i = 0; i < 260; i++) {
      x.globalAlpha = 0.12 + rand() * 0.55;
      x.fillStyle = rand() > 0.5 ? "#FFFFFF" : (rand() > 0.5 ? "#F6C64B" : "#22E4EE");
      x.beginPath();
      x.arc(rand() * W, rand() * H, rand() * 1.7 + 0.35, 0, Math.PI * 2);
      x.fill();
    }
    x.globalAlpha = 1;

    const scale = W / card.width;
    const drawH = card.height * scale;
    const top = Math.round((H - drawH) / 2) - 40;
    x.drawImage(card, 0, top, W, drawH);
    return out;
  }

  async function drawInto(target, data, options) {
    const format = options && options.format ? options.format : "card";
    let source = await buildStoryCardCanvas(data);

    if (format === "story") {
      source = composeStory(source, data && data.dream_number);
    }

    if (!target) return source;
    target.width = source.width;
    target.height = source.height;
    target.getContext("2d").drawImage(source, 0, 0);
    return target;
  }

  window.ODECard = {
    canvas: buildStoryCardCanvas,
    draw: drawInto,
    blob: async function (data, options) {
      const c = await drawInto(null, data, options);
      return new Promise(function (resolve, reject) {
        c.toBlob(function (b) { b ? resolve(b) : reject(new Error("Unable to encode card")); }, "image/png", 1);
      });
    }
  };
})();
