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
import { useEffect, useMemo, useRef, useState } from "react";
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

function EmployeeOrderDetails({ order, authenticatedUser, onOrderSubmitted }) {
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [uploads, setUploads] = useState(() =>
    buildInitialUploads(order.specification),
  );
  const [existingUploads, setExistingUploads] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [uploadsError, setUploadsError] = useState("");

  const isOrderClosed =
    order.status === "delivered" ||
    order.status === "completed" ||
    order.hasUploads;

  const specificationSignature = order.specification
    .map((item) => `${item.id}:${item.label}:${item.required ? 1 : 0}`)
    .join("|");
  const uploadsTemplateRef = useRef(buildInitialUploads(order.specification));
  const previousSpecificationSignatureRef = useRef(specificationSignature);

  if (specificationSignature !== previousSpecificationSignatureRef.current) {
    previousSpecificationSignatureRef.current = specificationSignature;
    uploadsTemplateRef.current = buildInitialUploads(order.specification);
  }

  useEffect(() => {
    setRegistrationNumber(order.registrationNumber || "");
    setNotes("");
    setUploads(uploadsTemplateRef.current);
    setSubmitMessage("");
    setUploadsError("");
  }, [order.id, specificationSignature, order.registrationNumber]);

  useEffect(() => {
    if (!isOrderClosed) {
      setExistingUploads([]);
      return;
    }

    fetch(`${API_URL}/order-uploads/order/${order.id}`)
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
        setExistingUploads(data);
        setUploadsError("");
      })
      .catch((error) => {
        console.error("Blad podczas pobierania plikow zlecenia:", error);
        setExistingUploads([]);
        setUploadsError(error.message);
      });
  }, [isOrderClosed, order.id]);

  const missingRequiredItems = useMemo(
    () =>
      order.specification.filter((item) => item.required && !uploads[item.id]),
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

    if (isOrderClosed) {
      return;
    }

    if (missingRequiredItems.length) {
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage("");

    try {
      const uploadEntries = Object.entries(uploads).filter(([, file]) =>
        Boolean(file),
      );

      for (const [specificationId, file] of uploadEntries) {
        const specification = order.specification.find(
          (item) => item.id === specificationId,
        );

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

      const finalizeResponse = await fetch(
        `${API_URL}/orders/${order.id}/mark-delivered`,
        {
          method: "POST",
        },
      );
      const finalizeData = await finalizeResponse.json().catch(() => null);

      if (!finalizeResponse.ok) {
        throw new Error(
          finalizeData?.message || "Nie udalo sie zamknac zlecenia.",
        );
      }

      setExistingUploads((current) => [
        ...current,
        ...uploadEntries.map(([specificationId, file]) => {
          const specification = order.specification.find(
            (item) => item.id === specificationId,
          );

          return {
            id: `${specificationId}-${file.name}`,
            specificationId,
            specificationLabel: specification?.label || specificationId,
            originalName: file.name,
            uploadedByName:
              `${authenticatedUser.firstName} ${authenticatedUser.lastName ?? ""}`.trim(),
            createdAt: new Date().toISOString(),
            downloadUrl: null,
          };
        }),
      ]);
      setSubmitMessage("Zlecenie zostalo wyslane i jest juz zamkniete.");
      onOrderSubmitted?.();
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
                    background:
                      "linear-gradient(180deg, #ffffff 0%, #f4f6f9 100%)",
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
                isOrderClosed || missingRequiredItems.length === 0
                  ? "linear-gradient(135deg, #edf9f1 0%, #f7fffa 100%)"
                  : "linear-gradient(135deg, #fff5f5 0%, #fffafa 100%)",
              borderColor:
                isOrderClosed || missingRequiredItems.length === 0
                  ? "#b7dfc2"
                  : "#ffcdd2",
            }}
          >
            <Stack direction="row" justifyContent="space-between" spacing={2}>
              <Box>
                <Typography fontWeight={700}>Postep materialow</Typography>
                <Typography color="text.secondary">
                  {isOrderClosed
                    ? `Zlecenie zostalo wyslane. Przeslano ${existingUploads.length} plikow.`
                    : `Dodano ${uploadedItemsCount} z ${totalItemsCount} wymaganych lub wybranych pozycji.`}
                </Typography>
              </Box>
              <Chip
                label={
                  isOrderClosed
                    ? "Wyslane"
                    : `${uploadedItemsCount}/${totalItemsCount}`
                }
                color={
                  isOrderClosed || missingRequiredItems.length === 0
                    ? "success"
                    : "warning"
                }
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
          <Stack spacing={0.5}>
            <Typography variant="h6">Lista zdjec do zrobienia</Typography>
            <Typography color="text.secondary">
              {isOrderClosed
                ? "To zlecenie zostalo juz wyslane. Mozesz tylko podejrzec przeslane materialy."
                : "Dodaj tylko wymagane zdjecia zgodnie z lista ponizej."}
            </Typography>
          </Stack>

          <TextField
            fullWidth
            label="Numer rejestracyjny"
            value={registrationNumber}
            InputProps={{ readOnly: true }}
            helperText="Numer rejestracyjny jest ustawiany przez administratora i nie może być zmieniany przez pracownika."
            disabled
          />

          <List disablePadding>
            {order.specification.map((item, index) => (
              <Box key={item.id}>
                {index > 0 ? <Divider /> : null}
                {(() => {
                  const hasUpload = Boolean(uploads[item.id]);
                  const uploadedFile = existingUploads.find(
                    (upload) => upload.specificationId === item.id,
                  );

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
                              <Stack
                                direction="row"
                                spacing={1}
                                flexWrap="wrap"
                              >
                                <Chip
                                  color={item.required ? "error" : "default"}
                                  label={
                                    item.required ? "Wymagane" : "Opcjonalne"
                                  }
                                  size="small"
                                />
                                <Chip
                                  color={hasUpload ? "success" : "default"}
                                  label={
                                    hasUpload ? "Zdjecie dodane" : "Oczekuje"
                                  }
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
                                <Typography
                                  sx={{ color: "#1f6f43", fontWeight: 700 }}
                                >
                                  Zdjecie gotowe do wysylki
                                </Typography>
                                <Typography
                                  variant="body2"
                                  sx={{ color: "#477257" }}
                                >
                                  Wybrano plik: {uploads[item.id].name}
                                </Typography>
                              </Paper>
                            ) : uploadedFile ? (
                              <Paper
                                variant="outlined"
                                sx={{
                                  p: 1.5,
                                  borderRadius: 2.5,
                                  backgroundColor: "#edf9f1",
                                  borderColor: "#b7dfc2",
                                }}
                              >
                                <Typography
                                  sx={{ color: "#1f6f43", fontWeight: 700 }}
                                >
                                  Material zostal juz przeslany
                                </Typography>
                                <Typography
                                  variant="body2"
                                  sx={{ color: "#477257" }}
                                >
                                  Plik: {uploadedFile.originalName}
                                </Typography>
                              </Paper>
                            ) : null}

                            {isOrderClosed ? null : (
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
                                  boxShadow: hasUpload
                                    ? "0 10px 24px rgba(46, 125, 50, 0.18)"
                                    : "none",
                                }}
                              >
                                {hasUpload ? "Zmien zdjecie" : "Dodaj zdjecie"}
                                <input
                                  type="file"
                                  hidden
                                  accept="image/*"
                                  capture="environment"
                                  onChange={(event) =>
                                    handleFileChange(item.id, event)
                                  }
                                />
                              </Button>
                            )}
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
            disabled={isOrderClosed}
          />

          <Paper
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 3,
              bgcolor:
                isOrderClosed || !missingRequiredItems.length
                  ? "#f3fbf5"
                  : "#fff5f5",
              borderColor:
                isOrderClosed || !missingRequiredItems.length
                  ? "#b7dfc2"
                  : "#ffcdd2",
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography fontWeight={700}>
                {isOrderClosed
                  ? "To zlecenie jest zamkniete i dostepne tylko do podgladu."
                  : missingRequiredItems.length
                    ? `Brakuje ${missingRequiredItems.length} wymaganych zdjec.`
                    : "Wszystkie wymagane zdjecia zostaly dodane."}
              </Typography>
            </Stack>
          </Paper>

          {isOrderClosed ? (
            <Stack spacing={2}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  borderColor: "#b7dfc2",
                  backgroundColor: "#f3fbf5",
                }}
              >
                <Typography fontWeight={700}>Przeslane materialy</Typography>
              </Paper>

              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  borderColor: "#b7dfc2",
                  backgroundColor: "#f3fbf5",
                }}
              >
                <Stack spacing={1}>
                  {uploadsError ? (
                    <Typography color="error">{uploadsError}</Typography>
                  ) : existingUploads.length ? (
                    existingUploads.map((upload) => (
                      <Stack
                        key={upload.id}
                        direction={{ xs: "column", sm: "row" }}
                        justifyContent="space-between"
                        spacing={1}
                      >
                        <Typography>
                          {upload.specificationLabel}: {upload.originalName}
                        </Typography>
                      </Stack>
                    ))
                  ) : (
                    <Typography color="text.secondary">
                      Brak zapisanych plikow do podgladu.
                    </Typography>
                  )}
                </Stack>
              </Paper>
            </Stack>
          ) : null}

          {submitMessage ? (
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 3,
                borderColor: submitMessage.includes("blad")
                  ? "#ffd7d7"
                  : "#b7dfc2",
                backgroundColor: submitMessage.includes("blad")
                  ? "#fff8f8"
                  : "#f3fbf5",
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
              disabled={
                isOrderClosed || missingRequiredItems.length > 0 || isSubmitting
              }
            >
              {isOrderClosed
                ? "Zlecenie wyslane"
                : isSubmitting
                  ? "Trwa wysylanie..."
                  : "Wyslij materialy"}
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Stack>
  );
}

export default EmployeeOrderDetails;
