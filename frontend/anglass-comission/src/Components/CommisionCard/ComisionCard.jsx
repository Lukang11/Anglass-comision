import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import { useNavigate } from "react-router-dom";

function ComisionCard({ commission }) {
  const navigate = useNavigate();

  return (
    <Box m={2}>
      <Card elevation={3} sx={{ borderLeft: "4px solid red" }}>
        <CardContent>
          <Typography variant="subtitle2" color="text.secondary">
            Od: {commission.from}
          </Typography>
          <Typography variant="h6" component="div">
            {commission.subject}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Otrzymano: {commission.receivedAt}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Data: {commission.date}
          </Typography>
          <Typography variant="body1" sx={{ mt: 2 }}>
            {commission.content}
          </Typography>
          <Box sx={{ mt: 2, textAlign: "right" }}>
            <Button
              variant="contained"
              color="error"
              onClick={() =>
                navigate("/admin/orders/new", { state: { commission } })
              }
            >
              Utworz zlecenie
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default ComisionCard;
