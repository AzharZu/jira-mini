import { Suspense, lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import ProtectedRoute from "../components/ProtectedRoute";
import Skeleton from "../components/Skeleton";

const Landing = lazy(() => import("../pages/Landing"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const Dashboard = lazy(() => import("../pages/Dashboard"));
const Projects = lazy(() => import("../pages/Projects"));
const ProjectDetails = lazy(() => import("../pages/ProjectDetails"));
const Board = lazy(() => import("../pages/Board"));
const Settings = lazy(() => import("../pages/Settings"));
const Forbidden = lazy(() => import("../components/Forbidden"));
const NotFound = lazy(() => import("../pages/NotFound"));

function withSuspense(page) {
  return <Suspense fallback={<Skeleton type="page" rows={6} />}>{page}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: withSuspense(<Landing />)
  },
  {
    path: "/login",
    element: withSuspense(<Login />)
  },
  {
    path: "/register",
    element: withSuspense(<Register />)
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "/dashboard",
            element: withSuspense(<Dashboard />)
          },
          {
            path: "/forbidden",
            element: withSuspense(<Forbidden />)
          },
          {
            path: "/projects",
            element: withSuspense(<Projects />)
          },
          {
            path: "/projects/:projectId",
            element: withSuspense(<ProjectDetails />)
          },
          {
            path: "/projects/:projectId/board",
            element: withSuspense(<Board />)
          },
          {
            path: "/projects/:projectId/settings",
            element: withSuspense(<Settings />)
          }
        ]
      }
    ]
  },
  {
    path: "*",
    element: withSuspense(<NotFound />)
  }
]);
