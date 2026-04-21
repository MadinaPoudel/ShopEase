import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import api from "../api/axios.js";

const query = (search) => Object.fromEntries(new URLSearchParams(search));

export default function KhaltiResult() {
  const location = useLocation();
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = query(location.search);
    const pidx = params.idx || params.pidx;
    if (!pidx) {
      setStatus("error");
      setMessage("Payment ID missing from Khalti response.");
      return;
    }

    const verify = async () => {
      try {
        const { data } = await api.post("/khalti/verify", { pidx });
        if (data && data.status === "Completed") {
          setStatus("success");
          setMessage("Payment verified.");
        } else {
          setStatus("error");
          setMessage(data.detail ?? "Payment verification failed.");
        }
      } catch (err) {
        setStatus("error");
        setMessage("Verification failed.");
      }
    };

    verify();
  }, [location.search]);

  const result = {
    verifying: { title: "Verifying", description: "Checking the Khalti payment completion…" },
    success: { title: "Success", description: message || "Payment successful." },
    error: { title: "Failed", description: message || "Payment could not be verified." },
  }[status];

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f9f5ef] px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-[28px] border border-gray-200 bg-white p-8 text-center shadow-lg">
        <p className="text-xs uppercase tracking-[0.4em] text-gray-400">{result.title}</p>
        <h1 className="text-3xl font-semibold text-charcoal">{result.description}</h1>
        {status === "success" ? (
          <Link
            to="/orders"
            className="inline-flex rounded-full border border-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold"
          >
            View Order
          </Link>
        ) : (
          <Link
            to="/shop"
            className="inline-flex rounded-full border border-charcoal px-6 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-charcoal"
          >
            Back to Shop
          </Link>
        )}
      </div>
    </main>
  );
}
