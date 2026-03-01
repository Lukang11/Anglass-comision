import Box from "@mui/material/Box";
import React, { useEffect } from "react";
import { useState } from "react";
import ComisionCard from "../CommisionCard/ComisionCard";

function CommisionTable() {
  const [commissions, setCommissions] = useState([]);
  useEffect(() => {
    fetch("http://localhost:8000/mail")
      .then((response) => response.json())
      .then((data) => setCommissions(data))
      .catch((error) => console.error("Error fetching commissions:", error));
  }, []);

  return (
    <Box
      border={"1px solid black"}
      m={"auto"}
      height={"90vh"}
      width={"90vw"}
      sx={{ overflow: "auto" }}
    >
      {console.log(commissions)}
      {commissions.length > 0 &&
        commissions.map((commission) => (
          <ComisionCard commission={commission} key={commission.id} />
        ))}
    </Box>
  );
}

export default CommisionTable;
