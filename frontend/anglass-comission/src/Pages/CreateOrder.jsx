import React, { useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import { useLocation } from "react-router-dom";
import Paper from "@mui/material/Paper";
function CreateOrder() {
  const location = useLocation();
  const commission = location.state?.commission || null;
  const commissionId = commission?.id || null;

  const [nrRejestracyjny, setNrRejestracyjny] = useState("");
  const [zdjecia, setZdjecia] = useState({
    przod: false,
    tyl: false,
    lewyBok: false,
    prawyBok: false,
  });

  const handleCheckboxChange = (event) => {
    setZdjecia({
      ...zdjecia,
      [event.target.name]: event.target.checked,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      registrationNumber: nrRejestracyjny,
      photos: zdjecia,
      commissionId,
    };
    console.log("Zlecenie payload", payload);
    alert("Zlecenie utworzone (sprawdź konsolę)");
  };

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", mt: 4, p: 2 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
        }}
      >
        <Box component="form" onSubmit={handleSubmit} sx={{ flex: 1 }}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Utwórz nowe zlecenie
            </Typography>
            <TextField
              fullWidth
              label="Numer rejestracyjny"
              value={nrRejestracyjny}
              onChange={(e) => setNrRejestracyjny(e.target.value)}
              margin="normal"
            />
            <Box sx={{ mt: 2 }}>
              <Button variant="contained" color="error" component="label">
                Prześlij zdjęcie pracownika
                <input
                  type="file"
                  hidden
                  onChange={(e) => console.log(e.target.files)}
                />
              </Button>
            </Box>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Rodzaje zdjęć do wykonania
            </Typography>
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    name="przod"
                    checked={zdjecia.przod}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Przód"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="tyl"
                    checked={zdjecia.tyl}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Tył"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="lewyBok"
                    checked={zdjecia.lewyBok}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Lewy bok"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="prawyBok"
                    checked={zdjecia.prawyBok}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Prawy bok"
              />
            </FormGroup>
            <input
              type="hidden"
              name="commissionId"
              value={commissionId || ""}
            />
            <Box sx={{ mt: 3, textAlign: "right" }}>
              <Button type="submit" variant="contained" color="error">
                Zapisz
              </Button>
            </Box>
          </Paper>
        </Box>

        <Box sx={{ width: { xs: "100%", md: 320 } }}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h6">Szczegóły zlecenia</Typography>
              {commission ? (
                <>
                  <Typography variant="subtitle2" color="textSecondary">
                    Od: {commission.from}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Otrzymano: {commission.receivedAt}
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 1 }}>
                    Temat: {commission.subject}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    ID: {commissionId}
                  </Typography>
                </>
              ) : (
                <Typography variant="body2" color="textSecondary">
                  Brak danych zlecenia. Utwórz zlecenie ręcznie lub wybierz
                  zlecenie z listy.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}

export default CreateOrder;
