import React, { useState } from "react";
import Dashboard from "./Dashboard";
import { Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import TemplatesList from "./TemplatesList";

const pages = ["Stats", "Survey templates"] as const;
type Page = (typeof pages)[number];

const EmployeeDashboard: React.FC = () => {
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
    "Survey templates": (
      <>
        <TemplatesList role="Employee"/>
      </>
    ),
  };

  const navItems = (
    <>
      <Button className="navbtn" onClick={() => setSelectedPage("Stats")}>
        Stats
      </Button>
      <Button
        className="navbtn"
        onClick={() => setSelectedPage("Survey templates")}
      >
        Survey templates
      </Button>
      <Button className="navbtn" onClick={() => navigate("/help-form")}>
        Need help?
      </Button>      
    </>
  );

  return (
    <Dashboard
      role="Employee"
      navItems={navItems}
      children={pageContent[selectedPage]}
    />
  );
};

export default EmployeeDashboard;
