import React from "react";
import { Grid, Paper,  Typography, Button } from "@mui/material";
import "./ThankyouStyle.scss";
import "../index.scss";

type UnauthorizedProps = {
  onBack: () => void;
};

const Unauthorized: React.FC<UnauthorizedProps> = ({ onBack }) => {
  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      ml={{xs:'7.5vw',sm:'12vw',xl:'15vw'}}
    >
      <Grid width={{ xs: "85vw", sm: "76vw", xl: "70vw" }}>
        <Paper
          elevation={24}
          sx={{
            padding: {xs:3.5,md:5,xl:9},
            borderRadius: 2,
            textAlign: "center",
          }}
        >
          <Typography
            className="title-desc"
            variant="body1"
            color="text.secondary"
            mb={{xs:5,lg:8}}
            fontSize={{xs:25,sm:40,xl:38}}
          >
            You don't have the rights to visit this page.
          </Typography>
          <Button
            sx={{ border: 2, borderColor: "transparent",width:'fit-content'}}
            className="btn-auth"
            variant="contained"
            onClick={onBack}
          >
            Back to Login
          </Button>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default Unauthorized;
