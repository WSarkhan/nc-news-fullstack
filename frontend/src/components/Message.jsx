import { Link } from "react-router-dom";

export const Message = ({ title, children }) => (
  <div className="message" role="alert">
    <h1>{title}</h1>
    <p>{children}</p>
    <Link to="/">See all articles</Link>
  </div>
);
