import React, { useState } from "react";
import Dashboard from "./Dashboard";
import { Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import TemplatesList from "./TemplatesList";
import AllEmployeesPage from "../pages/AllEmployeesPage";
import Register from "./Register";
import AllPlacesPage from "../pages/AllPlacesPage";

const pages = ["Stats", "Places", "Employees", "Templates","Register"] as const;
type Page = (typeof pages)[number];

const BossDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedPage, setSelectedPage] = useState<Page>("Stats");

  const pageContent: Record<Page, React.ReactNode> = {
    Stats: (
      <>
        <Typography variant="h5" gutterBottom>
          Stats
        </Typography>
        <Typography>Here’s your dashboard data and summary.</Typography>
      </>
    ),
    Places: (
      <>
       <AllPlacesPage/>
      </>
    ),
    Templates: (
      <>
        <TemplatesList role="Boss"/>
      </>
    ),
    Employees: (
      <>
        <AllEmployeesPage />
      </>
    ),
    Register: (
      <>
        <Register role={2} />
      </>
    ),
  };

  const navItems = (
    <>
      <Button className="navbtn" onClick={() => setSelectedPage("Places")}>
        Places
      </Button>
      <Button className="navbtn" onClick={() => setSelectedPage("Employees")}>
        Employees
      </Button>
      <Button className="navbtn" onClick={() => setSelectedPage("Templates")}>
        Survey Templates
      </Button>
      <Button className="navbtn" onClick={() => setSelectedPage("Stats")}>
        Stats
      </Button>
      <Button className="navbtn" onClick={() => setSelectedPage("Register")}>
        Register
      </Button>
      <Button className="navbtn" onClick={() => navigate("/help-form")}>
        Need help?
      </Button>
    </>
  );

  return (
    <Dashboard
      role="Boss"
      navItems={navItems}
      children={pageContent[selectedPage]}
    />
  );
};

export default BossDashboard;
