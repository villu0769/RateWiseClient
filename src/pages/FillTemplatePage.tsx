import { Box } from "@mui/material";
import Template from "../components/Template";
import { useLocation } from 'react-router-dom';

const FillTemplatePage = () => {
  const location = useLocation();
  const { templateData } = location.state || {}; 

  return (
    <Box width={"100vw"} mt={5} mb={5} textAlign={"center"}>
      <Template templateData={templateData} />
    </Box>
  );
};
export default FillTemplatePage;
