import * as React from "react";
import { useState, type ReactNode } from "react";
import { useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import CssBaseline from "@mui/material/CssBaseline";
import MuiAppBar, {
  type AppBarProps as MuiAppBarProps,
} from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { Button, ButtonGroup } from "@mui/material";
import "./DashboardStyle.scss";

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
  className?: string;
}
const AppBar: React.FC<AppBarProps> = ({ open, ...props }) => {
  return <MuiAppBar {...props} />;
};

const DrawerHeader = ({ children }: { children?: ReactNode }) => {
  return <div className="drawer-header">{children}</div>;
};

const Main = ({ open, children }: { open: boolean; children?: ReactNode }) => {
  return <main className={open ? "main mainOpen" : "main"}>{children}</main>;
};

type DashboardProps = {
  role: string;
  navItems: ReactNode;
  children: ReactNode;
};

const Dashboard: React.FC<DashboardProps> = ({ role, navItems, children }) => {
  const theme = useTheme();
  const [open, setOpen] = useState<boolean>(false);

  const handleDrawerOpen = () => setOpen(true);
  const handleDrawerClose = () => setOpen(false);

  return (
    <>
      <Box
        sx={{ display: "flex", overflowX: "hidden" }}
        className="navigationDrawer"
      >
        <CssBaseline />
        <AppBar
          position="fixed"
          open={open}
          sx={{ backgroundColor: "white", zIndex: 2 }}
        >
          <Toolbar>
            <IconButton
              color="inherit"
              size="small"
              aria-label="open drawer"
              onClick={handleDrawerOpen}
              edge="start"
              sx={{ mr: 2, ...(open && { display: "none" }) }}
            >
              <MenuIcon sx={{ color: "#002072" }} />
            </IconButton>
            <img src="/src/assets/big logo.png" alt="Logo" id="headerLogo" />
          </Toolbar>
        </AppBar>

        <Drawer
          variant="persistent"
          anchor="left"
          open={open}
          sx={{
            zIndex: 1,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              background: "white",
              boxSizing: "border-box",
            },
          }}
        >
          <DrawerHeader>
            <h2>{role}</h2>
            <IconButton className="navIcon" onClick={handleDrawerClose}>
              {theme.direction === "ltr" ? (
                <ChevronLeftIcon />
              ) : (
                <ChevronRightIcon />
              )}
            </IconButton>
          </DrawerHeader>

          <ButtonGroup
            orientation="vertical"
            variant="text"
            className="navigationContent"
            disableRipple
            disableElevation
          >
            {navItems}
            <Button
              className="navbtn"
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("role");
                window.location.href = "/login";
              }}
            >
              Log Out
            </Button>
          </ButtonGroup>
        </Drawer>

        <Main open={open}>
          <DrawerHeader />
          {children}
        </Main>
      </Box>
      <div className={open ? "footer footerOpen" : "footer"}>
        <center>All rights reserved © 2025 RateWise</center>
      </div>
    </>
  );
};

export default Dashboard;
