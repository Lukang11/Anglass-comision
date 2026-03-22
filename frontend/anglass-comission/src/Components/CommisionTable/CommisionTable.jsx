import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import React, { useEffect, useState } from "react";
import Typography from "@mui/material/Typography";
import ComisionCard from "../CommisionCard/ComisionCard";
import { API_URL } from "../../config/api";

function CommisionTable() {
  const [commissions, setCommissions] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/mail`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message || "Nie udalo sie pobrac wiadomosci ze skrzynki.",
          );
        }

        return data;
      })
      .then((data) => {
        setCommissions(data);
        setError("");
      })
      .catch((fetchError) => {
        console.error("Blad podczas pobierania zlecen:", fetchError);
        setError(fetchError.message);
      });
  }, []);

  if (error) {
    return (
      <Paper
        elevation={2}
        sx={{
          p: 3,
          borderRadius: 4,
          border: "1px solid #ffd7d7",
          backgroundColor: "#fff8f8",
        }}
      >
        <Typography variant="h6" sx={{ mb: 1 }}>
          Nie mozna pobrac wiadomosci
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {error}
        </Typography>
        <Button
          variant="contained"
          color="error"
          href={`${API_URL}/auth/login`}
        >
          Polacz skrzynke Microsoft
        </Button>
      </Paper>
    );
  }

  return (
    <Box
      sx={{
        overflow: "auto",
        maxHeight: "70vh",
        borderRadius: 4,
        backgroundColor: "#f9fbfd",
        border: "1px solid #e5e8ef",
        p: 1,
      }}
    >
      {commissions.length > 0 &&
        commissions.map((commission) => (
          <ComisionCard commission={commission} key={commission.id} />
        ))}
    </Box>
  );
}

export default CommisionTable;
