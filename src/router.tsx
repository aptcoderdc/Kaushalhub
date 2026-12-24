import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    basepath: import.meta.env.BASE_URL,
    scrollRestoration: true,
    // GitHub Pages serves each page at `/path/` and redirects `/path`, so every internal link
    // and client-side navigation uses the final, slash-ending URL (the same one as the canonicals).
    trailingSlash: "always",
    defaultPreloadStaleTime: 0,
  });

  return router;
};
