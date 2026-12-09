import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "180px",
          height: "180px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FDF6E7",
          border: "14px solid #C94A4A",
          borderRadius: "40px",
        }}
      >
        <div
          style={{
            width: "102px",
            height: "102px",
            display: "flex",
            position: "relative",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#C94A4A",
            border: "7px solid #4E2B17",
            borderRadius: "20px",
          }}
        >
          <div
            style={{
              width: "22px",
              height: "88px",
              backgroundColor: "#F9DC8C",
              position: "absolute",
            }}
          />
          <div
            style={{
              width: "88px",
              height: "22px",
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
