import { useContext, useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { fetchTopics } from "../utils/api";
import { capitalise } from "../utils/format";

export const Header = () => {
  const user = useContext(UserContext);
  const { pathname } = useLocation();
  const [topics, setTopics] = useState([]);

  useEffect(() => {
    // Without topics the site still works, so a failure just leaves "All".
    fetchTopics().then(setTopics).catch(() => {});
  }, []);

  return (
    <header className="header" data-topic={pathname.slice(1)}>
      <div className="header-inner">
        <Link to="/" className="wordmark">
          NC News
        </Link>
        <nav className="topics" aria-label="Topics">
          <NavLink to="/" end>
            All
          </NavLink>
          {topics.map(({ slug }) => (
            <NavLink key={slug} to={`/${slug}`} data-topic={slug}>
              {capitalise(slug)}
            </NavLink>
          ))}
        </nav>
        <div className="user">
          <img src={user.avatar_url} alt="" width="32" height="32" />
          <span>{user.username}</span>
        </div>
      </div>
    </header>
  );
};
