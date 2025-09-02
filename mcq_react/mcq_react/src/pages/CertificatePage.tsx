import { useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import html2pdf from "html2pdf.js";

const CertificatePage: React.FC = () => {
  const location = useLocation();
  const [certData, setCertData] = useState<any>(location.state);
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!location.state) {
      const data = localStorage.getItem("certificateData");
      if (data) setCertData(JSON.parse(data));
    }
  }, [location.state]);

  useEffect(() => {
    if (certData && certRef.current) {
      setTimeout(() => {
        html2pdf()
          .set({
            margin: 0,
            filename: "certificate.pdf",
            image: { type: "jpeg", quality: 1 },
            html2canvas: { scale: 3 },
            jsPDF: { unit: "pt", format: "a4", orientation: "portrait" },
          })
          .from(certRef.current)
          .save();
      }, 500);
    }
  }, [certData]);

  if (!certData) return <div>No certificate data found.</div>;

  // Fallbacks for missing fields
  const username = certData.username || "N/A";
  const fullname = certData.fullname || "N/A";
  const gmail = certData.gmail || "N/A";
  const subject = certData.subject || "N/A";
  const score = certData.score ?? "N/A";
  const total = certData.total ?? "N/A";

  return (
    <div
      style={{
        padding: 40,
        maxWidth: 700,
        margin: "40px auto",
        border: "8px solid gold",
        borderRadius: 24,
        background: "#fff",
        fontFamily: "'Georgia', serif",
        position: "relative",
        minHeight: 800,
      }}
      ref={certRef}
    >
      {/* Heading and Seal side by side */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 12,
          gap: 24,
        }}
      >
        <h1
          style={{
            textAlign: "center",
            fontSize: 40,
            letterSpacing: 2,
            color: "#bfa700",
            fontWeight: 700,
            margin: 0,
          }}
        >
          Certificate of Achievement
        </h1>
        <div
          style={{
            width: 60,
            height: 60,
            background: "gold",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold",
            fontSize: 32,
            color: "#fff",
            border: "4px solid #bfa700",
            marginLeft: 12,
            flexShrink: 0,
          }}
        >
          <span role="img" aria-label="seal">
            🏅
          </span>
        </div>
      </div>
      <hr
        style={{
          border: "none",
          borderTop: "2px solid #bfa700",
          margin: "24px 0 32px 0",
          width: "60%",
          marginLeft: "auto",
          marginRight: "auto",
        }}
      />
      <p
        style={{
          fontSize: 22,
          textAlign: "center",
          marginBottom: 32,
          color: "#333",
        }}
      >
        This is to certify that
      </p>
      <p
        style={{
          fontSize: 28,
          fontWeight: "bold",
          textAlign: "center",
          marginBottom: 8,
          color: "#2d2d2d",
          letterSpacing: 1,
        }}
      >
        {fullname}
      </p>
      <p
        style={{
          fontSize: 18,
          textAlign: "center",
          marginBottom: 16,
          color: "#555",
        }}
      >
        Username: <b>{username}</b> | Email: <b>{gmail}</b>
      </p>
      <p
        style={{
          fontSize: 22,
          textAlign: "center",
          marginBottom: 32,
          color: "#333",
        }}
      >
        has successfully completed the exam
      </p>
      <p
        style={{
          fontSize: 26,
          fontWeight: "bold",
          textAlign: "center",
          marginBottom: 16,
          color: "#bfa700",
        }}
      >
        {subject}
      </p>
      <p
        style={{
          fontSize: 20,
          textAlign: "center",
          marginBottom: 32,
          color: "#333",
        }}
      >
        and scored <b>{score}</b> out of <b>{total}</b>.
      </p>
      <div style={{ textAlign: "center", marginTop: 40 }}>
        <span style={{ fontSize: 20, color: "#2d2d2d" }}>
          <i>Congratulations!</i>
        </span>
      </div>
      <div style={{ textAlign: "right", marginTop: 60, color: "#888" }}>
        <span style={{ fontSize: 16 }}>
          Date: {new Date().toLocaleDateString()}
        </span>
      </div>
    </div>
  );
};

export default CertificatePage;
