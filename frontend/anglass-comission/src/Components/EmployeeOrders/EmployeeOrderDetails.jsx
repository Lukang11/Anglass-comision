import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useMemo, useState } from "react";
import { API_URL } from "../../config/api";

function formatRegistrationNumber(value) {
  return (value || "BRAK DANYCH").toUpperCase();
}

function buildInitialUploads(specification) {
  return specification.reduce((accumulator, item) => {
    accumulator[item.id] = null;
    return accumulator;
  }, {});
}

function EmployeeOrderDetails({ order, authenticatedUser }) {
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [uploads, setUploads] = useState(() =>
    buildInitialUploads(order.specification),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const missingRequiredItems = useMemo(
    () =>
      order.specification.filter(
        (item) => item.required && !uploads[item.id],
      ),
    [order.specification, uploads],
  );

  const uploadedItemsCount = useMemo(
    () => Object.values(uploads).filter(Boolean).length,
    [uploads],
  );

  const totalItemsCount = order.specification.length;

  const handleFileChange = (specificationId, event) => {
    const file = event.target.files?.[0] ?? null;

    setUploads((current) => ({
      ...current,
      [specificationId]: file,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
  };

  const handleUploadSubmit = async (event) => {
    handleSubmit(event);

    if (missingRequiredItems.length) {
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage("");

    try {
      const uploadEntries = Object.entries(uploads).filter(([, file]) => Boolean(file));

      for (const [specificationId, file] of uploadEntries) {
        const specification = order.specification.find((item) => item.id === specificationId);

        if (!file || !specification) {
          continue;
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("orderId", order.id);
        formData.append("specificationId", specification.id);
        formData.append("specificationLabel", specification.label);
        formData.append("uploadedByUserId", authenticatedUser.id);
        formData.append(
          "uploadedByName",
          `${authenticatedUser.firstName} ${authenticatedUser.lastName ?? ""}`.trim(),
        );
        formData.append("registrationNumber", registrationNumber);
        formData.append("notes", notes);

        const response = await fetch(`${API_URL}/order-uploads`, {
          method: "POST",
          body: formData,
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.message || "Nie udalo sie przeslac zdjec.");
        }
      }

      setSubmitMessage("Zdjecia zostaly przeslane do administratora.");
    } catch (error) {
      setSubmitMessage(error.message || "Wystapil blad podczas wysylki.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack spacing={2.5}>
      <Paper
        elevation={3}
        sx={{
          p: 3,
          borderRadius: 4,
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.98) 0%, rgba(255,248,245,0.98) 100%)",
          border: "1px solid #f4d7d0",
        }}
      >
        <Stack spacing={1.5}>
          <Box>
            <Typography variant="overline" color="error">
              Szczegoly zlecenia
            </Typography>
            <Typography variant="h5">{order.title}</Typography>
            <Typography color="text.secondary">{order.client}</Typography>
          </Box>

          <Paper
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 3,
              background: "linear-gradient(135deg, #f7f9fc 0%, #ffffff 100%)",
              borderColor: "#dfe6ef",
            }}
          >
            <Stack spacing={1.5}>
              <Typography fontWeight={700}>Pojazd do obslugi</Typography>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                alignItems={{ xs: "flex-start", sm: "center" }}
              >
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Marka samochodu
                  </Typography>
                  <Typography variant="h6">
                    {order.carBrand || "Nie podano marki"}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: { xs: "100%", sm: "auto" },
                    maxWidth: { xs: "100%", sm: 260 },
                    minWidth: { xs: 0, sm: 200 },
                    px: { xs: 1, sm: 1.5 },
                    py: { xs: 0.85, sm: 1.1 },
                    borderRadius: 2,
                    border: "2px solid #1f2430",
                    background: "linear-gradient(180deg, #ffffff 0%, #f4f6f9 100%)",
                    boxShadow: "0 8px 22px rgba(31, 36, 48, 0.08)",
                    overflow: "hidden",
                    boxSizing: "border-box",
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{ width: "100%", minWidth: 0 }}
                  >
                    <Box
                      sx={{
                        flexShrink: 0,
                        px: { xs: 0.75, sm: 1 },
                        py: 0.2,
                        borderRadius: 1,
                        backgroundColor: "#0d47a1",
                        color: "#ffffff",
                        fontSize: { xs: "0.65rem", sm: "0.75rem" },
                        fontWeight: 700,
                      }}
                    >
                      PL
                    </Box>
                    <Typography
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        textAlign: "center",
                        fontSize: { xs: "0.9rem", sm: "1.1rem" },
                        fontWeight: 800,
                        letterSpacing: { xs: "0.03em", sm: "0.08em" },
                        color: "#1f2430",
                        lineHeight: 1.2,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {formatRegistrationNumber(order.registrationNumber)}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
              <Typography color="text.secondary">
                Termin realizacji: {order.dueDate || "Brak terminu"}
              </Typography>
            </Stack>
          </Paper>

          <Typography color="text.secondary">{order.notes}</Typography>

          <Paper
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 3,
              background:
                missingRequiredItems.length === 0
                  ? "linear-gradient(135deg, #edf9f1 0%, #f7fffa 100%)"
                  : "linear-gradient(135deg, #fff5f5 0%, #fffafa 100%)",
              borderColor:
                missingRequiredItems.length === 0 ? "#b7dfc2" : "#ffcdd2",
            }}
          >
            <Stack direction="row" justifyContent="space-between" spacing={2}>
              <Box>
                <Typography fontWeight={700}>
                  Postep materialow
                </Typography>
                <Typography color="text.secondary">
                  Dodano {uploadedItemsCount} z {totalItemsCount} wymaganych lub
                  wybranych pozycji.
                </Typography>
              </Box>
              <Chip
                label={`${uploadedItemsCount}/${totalItemsCount}`}
                color={missingRequiredItems.length === 0 ? "success" : "warning"}
                sx={{ fontWeight: 700 }}
              />
            </Stack>
          </Paper>
        </Stack>
      </Paper>

      <Paper
        component="form"
        onSubmit={handleUploadSubmit}
        elevation={3}
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: { xs: 3, md: 4 },
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(249,250,252,0.98) 100%)",
          border: "1px solid #e7ebf1",
        }}
      >
        <Stack spacing={3}>
          <Box>
            <Typography variant="h6">Specyfikacja od administratora</Typography>
            <Typography color="text.secondary">
              Dodaj tylko te materialy, ktore sa wymagane dla tego zlecenia.
            </Typography>
          </Box>

          <TextField
            fullWidth
            label="Numer rejestracyjny"
            value={registrationNumber}
            onChange={(event) => setRegistrationNumber(event.target.value)}
          />

          <List disablePadding>
            {order.specification.map((item, index) => (
              <Box key={item.id}>
                {index > 0 ? <Divider /> : null}
                {(() => {
                  const hasUpload = Boolean(uploads[item.id]);

                  return (
                <ListItem
                  sx={{
                    px: 0,
                    py: 2,
                    alignItems: "flex-start",
                    display: "block",
                  }}
                >
                  <Stack spacing={1.5}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        borderRadius: 3,
                        borderColor: hasUpload ? "#b7dfc2" : "#e5e8ef",
                        backgroundColor: hasUpload ? "#f3fbf5" : "#ffffff",
                      }}
                    >
                      <Stack spacing={1.5}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 1,
                            flexWrap: "wrap",
                          }}
                        >
                          <ListItemText
                            primary={item.label}
                            secondary={item.description}
                          />
                          <Stack direction="row" spacing={1} flexWrap="wrap">
                            <Chip
                              color={item.required ? "error" : "default"}
                              label={item.required ? "Wymagane" : "Opcjonalne"}
                              size="small"
                            />
                            <Chip
                              color={hasUpload ? "success" : "default"}
                              label={hasUpload ? "Zdjecie dodane" : "Oczekuje"}
                              size="small"
                              variant={hasUpload ? "filled" : "outlined"}
                            />
                          </Stack>
                        </Box>

                        {hasUpload ? (
                          <Paper
                            variant="outlined"
                            sx={{
                              p: 1.5,
                              borderRadius: 2.5,
                              backgroundColor: "#edf9f1",
                              borderColor: "#b7dfc2",
                            }}
                          >
                            <Typography sx={{ color: "#1f6f43", fontWeight: 700 }}>
                              Zdjecie gotowe do wysylki
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#477257" }}>
                              Wybrano plik: {uploads[item.id].name}
                            </Typography>
                          </Paper>
                        ) : null}

                        <Button
                          fullWidth
                          size="large"
                          variant={hasUpload ? "contained" : "outlined"}
                          color={hasUpload ? "success" : "error"}
                          component="label"
                          sx={{
                            alignSelf: "stretch",
                            minHeight: 52,
                            fontWeight: 700,
                            boxShadow: hasUpload ? "0 10px 24px rgba(46, 125, 50, 0.18)" : "none",
                          }}
                        >
                          {hasUpload ? "Zmien zdjecie" : "Dodaj zdjecie"}
                          <input
                            type="file"
                            hidden
                            accept="image/*"
                            capture="environment"
                            onChange={(event) => handleFileChange(item.id, event)}
                          />
                        </Button>
                      </Stack>
                    </Paper>
                  </Stack>
                </ListItem>
                  );
                })()}
              </Box>
            ))}
          </List>

          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Uwagi do zlecenia"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />

          <Paper
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 3,
              bgcolor: missingRequiredItems.length ? "#fff5f5" : "#f3fbf5",
              borderColor: missingRequiredItems.length ? "#ffcdd2" : "#b7dfc2",
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography fontWeight={700}>
                {missingRequiredItems.length
                  ? `Brakuje ${missingRequiredItems.length} wymaganych zdjec.`
                  : "Wszystkie wymagane zdjecia zostaly dodane."}
              </Typography>
            </Stack>
          </Paper>

          {submitMessage ? (
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 3,
                borderColor: submitMessage.includes("blad") ? "#ffd7d7" : "#b7dfc2",
                backgroundColor: submitMessage.includes("blad") ? "#fff8f8" : "#f3fbf5",
              }}
            >
              <Typography>{submitMessage}</Typography>
            </Paper>
          ) : null}

          <Box
            sx={{
              position: { xs: "sticky", md: "static" },
              bottom: { xs: 12, md: "auto" },
              pb: { xs: 1, md: 0 },
              bgcolor: { xs: "transparent", md: "transparent" },
            }}
          >
            <Button
              type="submit"
              variant="contained"
              color="error"
              fullWidth
              size="large"
              disabled={missingRequiredItems.length > 0 || isSubmitting}
            >
              {isSubmitting ? "Trwa wysylanie..." : "Wyslij materialy"}
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Stack>
  );
}

export default EmployeeOrderDetails;
