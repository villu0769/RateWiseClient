import React from "react";
import { Grid, Paper, Box, Typography, Button } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import "./ThankyouStyle.scss";
import "../index.scss";
import { useNavigate } from "react-router-dom";


const Thankyou: React.FC = () => {
  const navigate = useNavigate();
  return (
    <Grid
      className="box-thank"
      container
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
    >
      <Grid>
        <Paper
          elevation={24}
          sx={{
            padding: 4,
            borderRadius: 2,
            textAlign: "center",
          }}
        >
          <Box mb={2}>
            <CheckCircleOutlineIcon
              sx={{ fontSize: 80, color: "success.main" }}
            />
          </Box>
          <Typography className="title-thank" variant="h4" gutterBottom>
            Thank you for your feedback!
          </Typography>
          <Typography
            className="title-desc"
            variant="body1"
            color="text.secondary"
            mb={4}
          >
            We appreciate your input and will use it to improve our service.
          </Typography>
          <Button
            sx={{ border: 2, borderColor: "transparent" }}
            className="btn-auth"
            variant="contained"
            fullWidth
            onClick={()=>navigate("/employee-dashboard")}
          >
            Back to Home
          </Button>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default Thankyou;
