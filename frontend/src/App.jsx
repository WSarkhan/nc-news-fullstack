import { useEffect } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { Container } from "@/components/atoms/Container";
import { Header } from "@/components/organisms/Header";
import { Message } from "@/components/molecules/Message";
import { UserContext } from "@/context/UserContext";
import { ArticlePage } from "@/pages/ArticlePage";
import { HomePage } from "@/pages/HomePage";

const loggedInUser = {
  username: "tickle122",
  name: "Tom Tickle",
  avatar_url:
    "https://vignette.wikia.nocookie.net/mrmen/images/d/d6/Mr-Tickle-9a.png/revision/latest?cb=20180127221953",
};

function App() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  // Start new pages at the top, but leave the browser's back button alone.
  useEffect(() => {
    if (navigationType === "PUSH") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <UserContext.Provider value={loggedInUser}>
      <Header />
      <Container as="main" className="pt-8 pb-20">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/:topic" element={<HomePage />} />
          <Route path="/articles/:articleId" element={<ArticlePage />} />
          <Route
            path="*"
            element={<Message title="Page not found">There&apos;s nothing at this address.</Message>}
          />
        </Routes>
      </Container>
    </UserContext.Provider>
  );
}

export default App;
