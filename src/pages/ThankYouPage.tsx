import React from "react";
import { useNavigate } from "react-router-dom";
import Thankyou from "../components/Thankyou";

const ThankYouPage: React.FC = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate("/feedback");
  };

  return <Thankyou onBack={handleBack} />;
};

export default ThankYouPage;
