import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API_URL } from "../config/api";

const statusLabelMap = {
  assigned: "Przypisane",
  "w-trakcie": "W trakcie",
  delivered: "Dostarczone",
  completed: "Zakonczone",
};

function AdminOrderDetails() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [orderError, setOrderError] = useState("");
  const [uploads, setUploads] = useState([]);
  const [uploadsError, setUploadsError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/orders/${orderId}`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.message || "Nie udalo sie pobrac zlecenia.");
        }

        return data;
      })
      .then((data) => {
        setOrder(data);
        setOrderError("");
      })
      .catch((error) => {
        console.error("Blad podczas pobierania zlecenia:", error);
        setOrder(null);
        setOrderError(error.message);
      });
  }, [orderId]);

  useEffect(() => {
    fetch(`${API_URL}/order-uploads/order/${orderId}`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message || "Nie udalo sie pobrac przeslanych plikow.",
          );
        }

        return data;
      })
      .then((data) => {
        setUploads(data);
        setUploadsError("");
      })
      .catch((error) => {
        console.error("Blad podczas pobierania plikow:", error);
        setUploads([]);
        setUploadsError(error.message);
      });
  }, [orderId]);

  if (!order) {
    return (
      <Box sx={{ maxWidth: 1000, mx: "auto", mt: 4, p: 2 }}>
        <Paper elevation={3} sx={{ p: 3, borderRadius: 4 }}>
          <Typography variant="h5" sx={{ mb: 1 }}>
            Nie znaleziono zlecenia
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            {orderError || "To zlecenie nie istnieje albo nie zostalo jeszcze zapisane."}
          </Typography>
          <Button variant="contained" color="error" onClick={() => navigate("/admin")}>
            Wroc do panelu admina
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", mt: 4, p: 2 }}>
      <Stack spacing={3}>
        <Paper elevation={3} sx={{ p: 3, borderRadius: 4 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <Box>
              <Typography variant="overline" color="error">
                Szczegoly zlecenia
              </Typography>
              <Typography variant="h4" sx={{ mb: 1 }}>
                {order.title}
              </Typography>
              <Typography color="text.secondary">
                ID zlecenia: {order.id}
              </Typography>
            </Box>
            <Button variant="outlined" color="inherit" onClick={() => navigate("/admin")}>
              Wroc do panelu
            </Button>
          </Stack>
        </Paper>

        <Paper elevation={3} sx={{ p: 3, borderRadius: 4 }}>
          <Stack spacing={1.5}>
            <Typography variant="h6">Podstawowe informacje</Typography>
            <Typography>Numer rejestracyjny: {order.registrationNumber || "Brak"}</Typography>
            <Typography>Klient: {order.client || "Brak"}</Typography>
            <Typography>Termin: {order.dueDate || "Brak terminu"}</Typography>
            <Typography>Lokalizacja: {order.location || "Brak lokalizacji"}</Typography>
            <Typography>
              Przypisany pracownik: {order.assignedEmployeeName || order.assignedEmployeeId || "Brak"}
            </Typography>
            <Typography>
              Data utworzenia: {order.createdAt ? new Date(order.createdAt).toLocaleString() : "Brak"}
            </Typography>
            <Typography>Uwagi: {order.notes || "Brak uwag"}</Typography>
            <Box>
              <Chip
                size="small"
                color={order.hasUploads ? "success" : "error"}
                label={`Status: ${statusLabelMap[order.status] ?? order.status ?? "Przypisane"}`}
              />
            </Box>
            {order.hasUploads ? (
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  backgroundColor: "#f3fbf5",
                  borderColor: "#b7dfc2",
                }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      bgcolor: "#2e7d32",
                      boxShadow: "0 0 0 5px rgba(46, 125, 50, 0.12)",
                      flexShrink: 0,
                    }}
                  />
                  <Typography sx={{ color: "#1f6f43", fontWeight: 700 }}>
                    Materialy zostaly dostarczone przez pracownika.
                  </Typography>
                </Stack>
              </Paper>
            ) : null}
          </Stack>
        </Paper>

        <Paper elevation={3} sx={{ p: 3, borderRadius: 4 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Specyfikacja dla pracownika
          </Typography>
          {order.specification?.length ? (
            <Stack spacing={2}>
              {order.specification.map((item) => (
                <Paper key={item.id} variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
                  <Typography fontWeight={700}>{item.label}</Typography>
                  <Typography color="text.secondary">{item.description}</Typography>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Typography color="text.secondary">
              Brak pozycji w specyfikacji.
            </Typography>
          )}
        </Paper>

        <Paper elevation={3} sx={{ p: 3, borderRadius: 4 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            sx={{ mb: 2 }}
          >
            <Typography variant="h6">Przeslane zdjecia</Typography>
            {uploads.length ? (
              <Button
                variant="contained"
                color="error"
                component="a"
                href={`${API_URL}/order-uploads/order/${orderId}/archive`}
              >
                Pobierz caly pakiet ZIP
              </Button>
            ) : null}
          </Stack>

          {uploadsError ? (
            <Typography color="error">{uploadsError}</Typography>
          ) : uploads.length ? (
            <Stack spacing={2}>
              {uploads.map((upload) => (
                <Paper key={upload.id} variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
                  <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", md: "center" }}
                  >
                    <Box>
                      <Typography fontWeight={700}>{upload.specificationLabel}</Typography>
                      <Typography color="text.secondary">
                        Dodal: {upload.uploadedByName}
                      </Typography>
                      <Typography color="text.secondary">
                        Plik: {upload.originalName}
                      </Typography>
                      <Typography color="text.secondary">
                        Data przeslania: {new Date(upload.createdAt).toLocaleString()}
                      </Typography>
                    </Box>
                    <Button
                      variant="contained"
                      color="error"
                      component="a"
                      href={`${API_URL}${upload.downloadUrl}`}
                    >
                      Pobierz na komputer
                    </Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Typography color="text.secondary">
              Pracownik nie przeslal jeszcze zadnych zdjec do tego zlecenia.
            </Typography>
          )}
        </Paper>
      </Stack>
    </Box>
  );
}

export default AdminOrderDetails;
