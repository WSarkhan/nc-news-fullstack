import { useRef } from "react";
import { Route, Routes } from "react-router-dom";
import { Container } from "@/components/atoms/Container";
import { SkipLink } from "@/components/atoms/SkipLink";
import { Header } from "@/components/organisms/Header";
import { SiteProvider } from "@/context/SiteProvider";
import { usePageChange } from "@/hooks/usePageChange";
import { ArticlePage } from "@/pages/ArticlePage";
import { ArticlesPage } from "@/pages/ArticlesPage";
import { FrontPage } from "@/pages/FrontPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { UsersPage } from "@/pages/UsersPage";
import { WriteArticlePage } from "@/pages/WriteArticlePage";

function App() {
  const mainRef = useRef(null);
  usePageChange(mainRef);

  return (
    <SiteProvider>
      <SkipLink />
      <Header />
      <Container as="main" id="main" ref={mainRef} tabIndex={-1} className="pt-8 pb-20 outline-none">
        <Routes>
          <Route path="/" element={<FrontPage />} />
          <Route path="/articles" element={<ArticlesPage />} />
          <Route path="/articles/new" element={<WriteArticlePage />} />
          <Route path="/articles/:articleId" element={<ArticlePage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/:topic" element={<ArticlesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Container>
    </SiteProvider>
  );
}

export default App;
