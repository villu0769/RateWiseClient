import React from "react";
import { useNavigate } from "react-router-dom";
import Review from "../components/Review";

const FeedbackPage: React.FC = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate("/thank-you");
  };

  return <Review onSubmitSuccess={handleSuccess} />;
};

export default FeedbackPage;
