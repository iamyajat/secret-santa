import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "64px",
          height: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FDF6E7",
          border: "5px solid #C94A4A",
          borderRadius: "16px",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            display: "flex",
            position: "relative",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#C94A4A",
            border: "3px solid #4E2B17",
            borderRadius: "8px",
          }}
        >
          <div
            style={{
              width: "8px",
              height: "30px",
              backgroundColor: "#F9DC8C",
              position: "absolute",
            }}
          />
          <div
            style={{
              width: "30px",
              height: "8px",
              backgroundColor: "#F9DC8C",
              position: "absolute",
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
