export default function Dashboard() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#020617",
        color: "white",
        padding: "40px"
      }}
    >
      <h1
        style={{
          fontSize: "42px",
          fontWeight: "700",
          marginBottom: "10px"
        }}
      >
        AI Risk Dashboard
      </h1>

      <p
        style={{
          color: "#94A3B8",
          marginBottom: "40px"
        }}
      >
        Banking Loan Risk Intelligence System
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
          gap: "24px"
        }}
      >
        <div
          style={{
            background: "#0f172a",
            padding: "28px",
            borderRadius: "20px",
            border: "1px solid #1e293b"
          }}
        >
          <h3>Total Customers</h3>
          <h1
            style={{
              fontSize: "48px",
              marginTop: "10px"
            }}
          >
            500
          </h1>
        </div>

        <div
          style={{
            background: "#0f172a",
            padding: "28px",
            borderRadius: "20px",
            border: "1px solid #ef4444"
          }}
        >
          <h3>High Risk</h3>
          <h1
            style={{
              fontSize: "48px",
              marginTop: "10px",
              color: "#ef4444"
            }}
          >
            23
          </h1>
        </div>

        <div
          style={{
            background: "#0f172a",
            padding: "28px",
            borderRadius: "20px",
            border: "1px solid #f59e0b"
          }}
        >
          <h3>Medium Risk</h3>
          <h1
            style={{
              fontSize: "48px",
              marginTop: "10px",
              color: "#f59e0b"
            }}
          >
            344
          </h1>
        </div>

        <div
          style={{
            background: "#0f172a",
            padding: "28px",
            borderRadius: "20px",
            border: "1px solid #10b981"
          }}
        >
          <h3>Low Risk</h3>
          <h1
            style={{
              fontSize: "48px",
              marginTop: "10px",
              color: "#10b981"
            }}
          >
            133
          </h1>
        </div>
      </div>
    </div>
  );
}