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
  created: "Utworzone",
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
    <Box sx={{ maxWidth: 1200, mx: "auto", mt: 4, p: 2 }}>
      <Stack spacing={3}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3 },
            borderRadius: 4,
            background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)",
            color: "#1f2937",
            border: "1px solid #dfe6ff",
            boxShadow: "0 18px 35px rgba(148, 163, 184, 0.12)",
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <Box>
              <Typography variant="overline" sx={{ letterSpacing: 1.4, color: "#4f46e5", fontWeight: 700 }}>
                SZCZEGOLY ZLECENIA
              </Typography>
              <Typography variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
                {order.title}
              </Typography>
              <Typography sx={{ color: "#475569" }}>
                ID zlecenia: {order.id}
              </Typography>
            </Box>
            <Button
              variant="outlined"
              sx={{
                color: "#1f2937",
                borderColor: "#cbd5e1",
                bgcolor: "#fff",
              }}
              onClick={() => navigate("/admin")}
            >
              Wroc do panelu
            </Button>
          </Stack>
        </Paper>

        <Stack direction={{ xs: "column", lg: "row" }} spacing={3}>
          <Paper elevation={0} sx={{ flex: 1.1, p: 3, borderRadius: 4, border: "1px solid #e5e7eb", background: "#fff" }}>
            <Stack spacing={2.5}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Informacje o zleceniu
              </Typography>

              <Stack spacing={1.6}>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" }, gap: 1 }}>
                  <Typography color="text.secondary">Numer rejestracyjny</Typography>
                  <Typography fontWeight={700}>{order.registrationNumber || "Brak"}</Typography>
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" }, gap: 1 }}>
                  <Typography color="text.secondary">Klient</Typography>
                  <Typography fontWeight={700}>{order.client || "Brak"}</Typography>
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" }, gap: 1 }}>
                  <Typography color="text.secondary">Termin</Typography>
                  <Typography fontWeight={700}>{order.dueDate || "Brak terminu"}</Typography>
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" }, gap: 1 }}>
                  <Typography color="text.secondary">Lokalizacja</Typography>
                  <Typography fontWeight={700}>{order.location || "Brak lokalizacji"}</Typography>
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" }, gap: 1 }}>
                  <Typography color="text.secondary">Pracownik</Typography>
                  <Typography fontWeight={700}>{order.assignedEmployeeName || order.assignedEmployeeId || "Brak"}</Typography>
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" }, gap: 1 }}>
                  <Typography color="text.secondary">Data utworzenia</Typography>
                  <Typography fontWeight={700}>{order.createdAt ? new Date(order.createdAt).toLocaleString() : "Brak"}</Typography>
                </Box>
              </Stack>

              <Box>
                <Chip
                  size="small"
                  color={order.hasUploads ? "success" : "error"}
                  label={`Status: ${statusLabelMap[order.status] ?? order.status ?? "Przypisane"}`}
                  sx={{ fontWeight: 700, px: 1 }}
                />
              </Box>

              {order.notes ? (
                <Paper
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 3, backgroundColor: "#f8fafc", borderColor: "#e2e8f0" }}
                >
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                    Uwagi
                  </Typography>
                  <Typography>{order.notes}</Typography>
                </Paper>
              ) : (
                <Typography color="text.secondary">Brak uwag do zlecenia.</Typography>
              )}
            </Stack>
          </Paper>

          <Paper elevation={0} sx={{ flex: 1, p: 3, borderRadius: 4, border: "1px solid #e5e7eb", background: "#fff" }}>
            <Stack spacing={2.5}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Status realizacji
              </Typography>

              {order.hasUploads ? (
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    backgroundColor: "#f0fdf4",
                    borderColor: "#bbf7d0",
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        bgcolor: "#22c55e",
                        boxShadow: "0 0 0 5px rgba(34, 197, 94, 0.12)",
                        flexShrink: 0,
                      }}
                    />
                    <Typography sx={{ color: "#166534", fontWeight: 700 }}>
                      Materialy zostaly dostarczone przez pracownika.
                    </Typography>
                  </Stack>
                </Paper>
              ) : (
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    backgroundColor: "#fff7ed",
                    borderColor: "#fed7aa",
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        bgcolor: "#f59e0b",
                        boxShadow: "0 0 0 5px rgba(245, 158, 11, 0.12)",
                        flexShrink: 0,
                      }}
                    />
                    <Typography sx={{ color: "#9a5d00", fontWeight: 700 }}>
                      Zlecenie oczekuje na materialy od pracownika.
                    </Typography>
                  </Stack>
                </Paper>
              )}

              <Box>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                  Specyfikacja
                </Typography>
                {order.specification?.length ? (
                  <Stack spacing={1.5}>
                    {order.specification.map((item) => (
                      <Paper key={item.id} variant="outlined" sx={{ p: 2, borderRadius: 3, backgroundColor: "#fafbfc" }}>
                        <Typography fontWeight={700}>{item.label}</Typography>
                        <Typography color="text.secondary">{item.description}</Typography>
                      </Paper>
                    ))}
                  </Stack>
                ) : (
                  <Typography color="text.secondary">Brak pozycji w specyfikacji.</Typography>
                )}
              </Box>
            </Stack>
          </Paper>
        </Stack>

        <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: "1px solid #e5e7eb", background: "#fff" }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            sx={{ mb: 2 }}
          >
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Przeslane zdjecia
            </Typography>
            {uploads.length ? (
              <Button
                variant="contained"
                component="a"
                href={`${API_URL}/order-uploads/order/${orderId}/archive`}
                sx={{ borderRadius: 2, bgcolor: "#4f46e5", "&:hover": { bgcolor: "#4338ca" } }}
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
                <Paper key={upload.id} variant="outlined" sx={{ p: 2.25, borderRadius: 3, backgroundColor: "#fafbfc" }}>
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
                      component="a"
                      href={`${API_URL}${upload.downloadUrl}`}
                      sx={{ borderRadius: 2, whiteSpace: "nowrap", bgcolor: "#4f46e5", "&:hover": { bgcolor: "#4338ca" } }}
                    >
                      Pobierz
                    </Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Paper
              variant="outlined"
              sx={{ p: 3, borderRadius: 3, backgroundColor: "#fafbfc", borderColor: "#e5e7eb" }}
            >
              <Typography color="text.secondary">
                Pracownik nie przeslal jeszcze zadnych zdjec do tego zlecenia.
              </Typography>
            </Paper>
          )}
        </Paper>
      </Stack>
    </Box>
  );
}

export default AdminOrderDetails;
