import { NavLink } from "react-router-dom";

export default function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      <p>Your link ledger will appear here.</p>
      <NavLink to="/login">Logout</NavLink>
    </div>
  );
}
