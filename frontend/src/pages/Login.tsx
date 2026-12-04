import { NavLink } from "react-router-dom";

export default function Login() {
  return (
    <div>
      <h1>Login</h1>
      <p>Sign in to your Linked account.</p>
      <NavLink to="/register">Create an account</NavLink>
    </div>
  );
}
