import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Home          from "./pages/Home";
import Details       from "./pages/Details";
import Checkout      from "./pages/Checkout";
import Result        from "./pages/Result";
import SearchResults from "./pages/SearchResults";
import Login         from "./pages/auth/Login";
import Register      from "./pages/auth/Register";
import Dashboard     from "./pages/Dashboard";
import Reviews       from "./pages/Reviews";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/"                element={<Home />} />
          <Route path="/experience/:id" element={<Details />} />
          <Route path="/checkout"        element={<Checkout />} />
          <Route path="/result"          element={<Result />} />
          <Route path="/search"          element={<SearchResults />} />
          <Route path="/auth/login"      element={<Login />} />
          <Route path="/auth/register"   element={<Register />} />
          <Route path="/reviews/:id"     element={<Reviews />} />
          <Route path="/dashboard"       element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;