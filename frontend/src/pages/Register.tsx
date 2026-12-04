import { NavLink } from "react-router-dom";

export default function Register() {
  return (
    <div>
      <h1>Register</h1>
      <p>Create your Linked account.</p>
      <NavLink to="/login">Already have an account?</NavLink>
    </div>
  );
}
