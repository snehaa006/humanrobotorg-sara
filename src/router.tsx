import { createBrowserRouter, type RouteObject } from "react-router"
import { RootLayout } from "@/components/layout/root-layout"
import { ErrorPage } from "@/pages/error"

/** Each page is its own chunk, loaded when its route is first visited. */
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => {
  const { default: Component } = await load()
  return { Component }
}

export const routes: RouteObject[] = [
  {
    path: "/",
    Component: RootLayout,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <div className="min-h-dvh" />,
    children: [
      { index: true, lazy: page(() => import("@/pages/home")) },
      { path: "robotics-companies", lazy: page(() => import("@/pages/robotics-companies")) },
      { path: "studies/:slug", lazy: page(() => import("@/pages/study")) },
      { path: "research", lazy: page(() => import("@/pages/research")) },
      { path: "our-work", lazy: page(() => import("@/pages/our-work")) },
      { path: "about", lazy: page(() => import("@/pages/about")) },
      { path: "team/:slug", lazy: page(() => import("@/pages/team-member")) },
      { path: "glossary", lazy: page(() => import("@/pages/glossary")) },
      { path: "glossary/:slug", lazy: page(() => import("@/pages/glossary-entry")) },
      { path: "contact", lazy: page(() => import("@/pages/contact")) },
      { path: "privacy", lazy: page(() => import("@/pages/privacy")) },
      { path: "*", lazy: page(() => import("@/pages/not-found")) },
    ],
  },
]

export const router = createBrowserRouter(routes)
