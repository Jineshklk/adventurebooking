import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axiosInstance";
import Header from "../../components/Header";

export default function Register() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async () => {
    if (!name || !email || !password) { setError("All fields required"); return; }
    setLoading(true); setError(null);
    try {
      const res = await api.post("/auth/register", { name, email, password });
      login(res.data.token, res.data.user);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const base = "w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400";

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex items-center justify-center py-16 px-4">
        <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md space-y-4">
          <h1 className="text-2xl font-semibold">Create account</h1>
          <input value={name}     onChange={e => setName(e.target.value)}     placeholder="Full Name" className={base} />
          <input value={email}    onChange={e => setEmail(e.target.value)}    placeholder="Email"     type="email"    className={base} />
          <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password"  type="password" className={base} />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button onClick={handleSubmit} disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl disabled:opacity-60">
            {loading ? "Creating account..." : "Create account"}
          </button>
          <p className="text-sm text-center text-gray-500">
            Already have one? <Link to="/auth/login" className="text-blue-600 hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}