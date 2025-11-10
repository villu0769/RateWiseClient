import Unauthorized from "../components/Unauthorized";
import { useNavigate } from "react-router-dom";

export default function UnauthorizedPage() {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate("/login");
  };
  return <Unauthorized onBack={handleBack} />;
}
