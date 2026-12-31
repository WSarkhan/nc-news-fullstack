import { useEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { Container } from "@/components/atoms/Container";
import { SkipLink } from "@/components/atoms/SkipLink";
import { Header } from "@/components/organisms/Header";
import { UserContext } from "@/context/UserContext";
import { ArticlePage } from "@/pages/ArticlePage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";

const loggedInUser = {
  username: "tickle122",
  name: "Tom Tickle",
  avatar_url:
    "https://vignette.wikia.nocookie.net/mrmen/images/d/d6/Mr-Tickle-9a.png/revision/latest?cb=20180127221953",
};

function App() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const mainRef = useRef(null);

  // Start new pages at the top, and tell screen readers that the page has changed.
  useEffect(() => {
    if (navigationType !== "PUSH") return;
    window.scrollTo(0, 0);
    mainRef.current.focus({ preventScroll: true });
  }, [pathname, navigationType]);

  return (
    <UserContext.Provider value={loggedInUser}>
      <SkipLink />
      <Header />
      <Container as="main" id="main" ref={mainRef} tabIndex={-1} className="pt-8 pb-20 outline-none">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/:topic" element={<HomePage />} />
          <Route path="/articles/:articleId" element={<ArticlePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Container>
    </UserContext.Provider>
  );
}

export default App;
