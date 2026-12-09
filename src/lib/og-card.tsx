import React from "react";
import { readFile } from "fs/promises";
import path from "path";

export async function loadPublicArtDataUri(relPath: string): Promise<string | null> {
  try {
    const abs = path.join(process.cwd(), "public", relPath.replace(/^\/+/, ""));
    const buf = await readFile(abs);
    const ext = path.extname(abs).toLowerCase();
    const mime = ext === ".png" ? "image/png" : "image/jpeg";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export interface OgFontDescriptor {
  name: string;
  data: Buffer;
  weight: 400 | 500 | 600 | 700;
  style: "normal";
}

let cachedFontsPromise: Promise<OgFontDescriptor[]> | null = null;

/**
 * Loads bundled Fredoka & Nunito TTF fonts from src/assets/fonts/ so every OG card
 * matches the exact rounded storybook typography of The Secret Santa Clubhouse.
 */
export function loadStorybookOgFonts(): Promise<OgFontDescriptor[]> {
  if (!cachedFontsPromise) {
    const fontDir = path.join(process.cwd(), "src", "assets", "fonts");
    cachedFontsPromise = Promise.all([
      readFile(path.join(fontDir, "Fredoka-Bold.ttf")),
      readFile(path.join(fontDir, "Nunito-Bold.ttf")),
      readFile(path.join(fontDir, "Nunito-SemiBold.ttf")),
    ]).then(([fredokaBold, nunitoBold, nunitoSemi]) => [
      { name: "Fredoka", data: fredokaBold, weight: 700, style: "normal" },
      { name: "Nunito", data: nunitoBold, weight: 700, style: "normal" },
      { name: "Nunito", data: nunitoSemi, weight: 600, style: "normal" },
    ]);
  }
  return cachedFontsPromise;
}

export interface CabinOgProps {
  badge: string;
  title: string;
  subtitle: string;
  code?: string;
  pills: Array<{ label: string; value: string }>;
  artDataUri?: string | null;
  critterDataUris?: string[];
  footerNote?: string;
}

/**
 * Satori-compatible 1200x630 storybook OG card template using Fredoka & Nunito fonts.
 */
export function renderStorybookOgCard({
  badge,
  title,
  subtitle,
  code,
  pills,
  artDataUri,
  critterDataUris = [],
  footerNote = "The Secret Santa Clubhouse",
}: CabinOgProps) {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        backgroundColor: "#C94A4A",
        backgroundImage:
          "repeating-linear-gradient(-45deg, #C94A4A 0px, #C94A4A 22px, #FFFDF8 22px, #FFFDF8 44px)",
        padding: "20px",
        fontFamily: "Nunito",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FDF6E7",
          border: "5px solid #4E2B17",
          borderRadius: "28px",
          padding: "36px 46px",
        }}
      >
        {/* Top Wooden Signboard Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#A0623B",
              border: "3px solid #4E2B17",
              borderRadius: "16px",
              padding: "10px 24px",
              boxShadow: "0 5px 0 #59331C",
              color: "#FFF8EB",
              fontFamily: "Fredoka",
              fontSize: "24px",
              fontWeight: 700,
              letterSpacing: "0.8px",
            }}
          >
            THE SECRET SANTA CLUBHOUSE
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#F9DC8C",
              border: "3px solid #59331C",
              borderRadius: "999px",
              padding: "8px 22px",
              color: "#3A2418",
              fontFamily: "Fredoka",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            {badge}
          </div>
        </div>

        {/* Center Content Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "36px",
            flex: 1,
            marginTop: "24px",
            marginBottom: "20px",
          }}
        >
          {/* Left Copy & Rules */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              gap: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontFamily: "Fredoka",
                fontSize: title.length > 26 ? "46px" : "56px",
                fontWeight: 700,
                color: "#3A2418",
                lineHeight: 1.08,
              }}
            >
              {title}
            </div>

            <div
              style={{
                display: "flex",
                fontFamily: "Nunito",
                fontSize: "23px",
                fontWeight: 600,
                color: "#6B4B38",
                lineHeight: 1.35,
              }}
            >
              {subtitle}
            </div>

            {pills.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginTop: "6px",
                }}
              >
                {pills.map((p) => (
                  <div
                    key={p.label}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      backgroundColor: "#FFFDF8",
                      border: "2.5px solid #B99265",
                      borderRadius: "16px",
                      padding: "10px 18px",
                      boxShadow: "0 3px 0 #C9A67D",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "Nunito",
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "#8E5430",
                        textTransform: "uppercase",
                      }}
                    >
                      {p.label}
                    </span>
                    <span
                      style={{
                        fontFamily: "Fredoka",
                        fontSize: "21px",
                        fontWeight: 700,
                        color: "#3A2418",
                      }}
                    >
                      {p.value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Artwork Frame */}
          {artDataUri && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#FFFDF8",
                border: "3px solid #6B3D22",
                borderRadius: "24px",
                padding: "16px",
                boxShadow: "0 6px 0 #7B4E31",
                width: "360px",
              }}
            >
              <img
                src={artDataUri}
                alt=""
                width={324}
                height={216}
                style={{
                  borderRadius: "14px",
                  objectFit: "cover",
                }}
              />
              {critterDataUris.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: "12px",
                    gap: "10px",
                  }}
                >
                  {critterDataUris.slice(0, 4).map((uri, i) => (
                    <img
                      key={i}
                      src={uri}
                      alt=""
                      width={56}
                      height={56}
                      style={{
                        borderRadius: "999px",
                        border: "3px solid #59331C",
                        objectFit: "cover",
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2.5px dashed #D8B792",
            paddingTop: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: "Nunito",
              fontSize: "20px",
              fontWeight: 700,
              color: "#7A5035",
            }}
          >
            {footerNote}
          </div>

          {code ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                backgroundColor: "#3D6B4E",
                border: "3px solid #22402D",
                borderRadius: "14px",
                padding: "8px 20px",
                color: "#FFFDF8",
                fontFamily: "Fredoka",
                fontSize: "22px",
                fontWeight: 700,
              }}
            >
              <span>CODE: {code}</span>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                backgroundColor: "#C94A4A",
                border: "3px solid #592020",
                borderRadius: "14px",
                padding: "8px 20px",
                color: "#FFFDF8",
                fontFamily: "Fredoka",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              Start a Cabin
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
