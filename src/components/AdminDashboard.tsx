import React, { useState } from "react";
import Dashboard from "./Dashboard";
import { Button, Typography } from "@mui/material";

import AllBossesPage from "../pages/AllBossesPage";
import AllOrganisationsPage from "../pages/AllOrganisationsPage";
import Register from "./Register";
const pages = ["Organisations", "Bosses", "Notifications", "Register"] as const;

type Page = (typeof pages)[number];

const AdminDashboard: React.FC = () => {
  const [selectedPage, setSelectedPage] = useState<Page>("Organisations");

  const pageContent: Record<Page, React.ReactNode> = {
    Organisations: (
      <>
        <AllOrganisationsPage />
      </>
    ),
    Bosses: (
      <>
        <AllBossesPage />
      </>
    ),
    Notifications: (
      <>
        <Typography variant="h5" gutterBottom>
          Notifications
        </Typography>
        <Typography>See and manage your notifications Here.</Typography>
      </>
    ),
    Register: (
      <>
        <Register role={1} />
      </>
    ),
  };

  const navItems = (
    <>
      <Button
        className="navbtn"
        onClick={() => setSelectedPage("Organisations")}
      >
        Organisations
      </Button>
      <Button className="navbtn" onClick={() => setSelectedPage("Bosses")}>
        Bosses
      </Button>
      <Button
        className="navbtn"
        onClick={() => setSelectedPage("Notifications")}
      >
        Notifications
      </Button>
      <Button className="navbtn" onClick={() => setSelectedPage("Register")}>
        Register
      </Button>
    </>
  );

  return (
    <Dashboard
      role="Admin"
      navItems={navItems}
      children={pageContent[selectedPage]}
    />
  );
};

export default AdminDashboard;
