import { NavLink } from "react-router-dom";

const tabs = [
  {
    label: "Overview",
    getTo: (projectId) => `/projects/${projectId}`
  },
  {
    label: "Board",
    getTo: (projectId) => `/projects/${projectId}/board`
  },
  {
    label: "Settings",
    getTo: (projectId) => `/projects/${projectId}/settings`
  }
];

export default function ProjectTabs({ projectId }) {
  return (
    <nav className="project-tabs" aria-label="Project navigation">
      {tabs.map((tab) => (
        <NavLink
          key={tab.label}
          className={({ isActive }) =>
            `project-tabs__link${isActive ? " project-tabs__link-active" : ""}`
          }
          to={tab.getTo(projectId)}
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
