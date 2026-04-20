import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useLocation, useNavigate } from "react-router-dom";
import { API_URL } from "../config/api";

const carBrands = [
  "Audi",
  "BMW",
  "Citroen",
  "Cupra",
  "Dacia",
  "Fiat",
  "Ford",
  "Honda",
  "Hyundai",
  "Jeep",
  "Kia",
  "Lexus",
  "Mazda",
  "Mercedes-Benz",
  "Mini",
  "Mitsubishi",
  "Nissan",
  "Opel",
  "Peugeot",
  "Porsche",
  "Renault",
  "Seat",
  "Skoda",
  "Suzuki",
  "Tesla",
  "Toyota",
  "Volkswagen",
  "Volvo",
];

const companyOptions = ["fgs", "szybex", "securit", "pilkington", "inne"];

const photoOptions = [
  {
    id: "front",
    label: "Przod pojazdu",
    description: "Zdjecie przodu pojazdu.",
  },
  {
    id: "rear",
    label: "Tyl pojazdu",
    description: "Zdjecie tylu pojazdu.",
  },
  {
    id: "left-side",
    label: "Lewy bok",
    description: "Zdjecie lewego boku pojazdu.",
  },
  {
    id: "right-side",
    label: "Prawy bok",
    description: "Zdjecie prawego boku pojazdu.",
  },
  {
    id: "vin",
    label: "Tabliczka VIN",
    description: "Czytelne zdjecie numeru VIN.",
  },
  {
    id: "szybex-front-right-damaged-before",
    label: "Przedni prawy bok uszkodzonej szyby przed wykonaniem uslugi",
    description:
      "Zdjecie przedniego prawego boku uszkodzonej szyby przed wykonaniem uslugi.",
  },
  {
    id: "szybex-damage-location",
    label: "Miejsce uszkodzenia",
    description: "Zdjecie miejsca uszkodzenia szyby.",
  },
  {
    id: "szybex-glass-logo-before-installation",
    label: "Logo szyby przed montazem",
    description: "Zdjecie logo szyby przed montazem.",
  },
  {
    id: "szybex-glass-logo-after-installation",
    label: "Logo szyby po montazu",
    description: "Zdjecie logo szyby po montazu.",
  },
  {
    id: "szybex-whole-glass-before-replacement",
    label: "Cala szyba przed wymiana",
    description: "Zdjecie calej szyby przed wymiana.",
  },
  {
    id: "szybex-whole-glass-after-replacement",
    label: "Cala szyba po wymianie",
    description: "Zdjecie calej szyby po wymianie.",
  },
  {
    id: "szybex-marked-chip-or-crack",
    label: "Odprysk lub pekniecie zaznaczone na szybie",
    description: "Zdjecie zaznaczonego na szybie odprysku lub pekniecia.",
  },
  {
    id: "szybex-vehicle-front",
    label: "Pojazd z przodu",
    description: "Zdjecie pojazdu z przodu.",
  },
  {
    id: "fgs-vehicle-diagonal-before",
    label: "Przekatna pojazdu z widoczna rejestracja i uszkodzona szyba",
    description:
      "Zdjecie przekatnej pojazdu z widoczna rejestracja i uszkodzona szyba.",
  },
  {
    id: "fgs-damaged-glass-marked-damage",
    label: "Uszkodzona szyba z zaznaczonym uszkodzeniem",
    description: "Zdjecie uszkodzonej szyby z zaznaczonym uszkodzeniem.",
  },
  {
    id: "fgs-damage-close-up",
    label: "Uszkodzenie w zblizeniu",
    description: "Zdjecie uszkodzenia w zblizeniu.",
  },
  {
    id: "fgs-vin-plate",
    label: "Tabliczka znamionowa z nr VIN pojazdu",
    description: "Zdjecie tabliczki znamionowej z numerem VIN pojazdu.",
  },
  {
    id: "fgs-vehicle-diagonal-after",
    label: "Przekatna samochodu z widoczna rejestracja po naprawie",
    description:
      "Zdjecie przekatnej samochodu z widoczna rejestracja po naprawie.",
  },
  {
    id: "fgs-new-glass-manufacturer-with-registration",
    label: "Producent nowo zamontowanej szyby z widocznym nr rej. pojazdu",
    description:
      "Zdjecie producenta nowo zamontowanej szyby z widocznym numerem rejestracyjnym pojazdu, przylozonym dowodem rejestracyjnym lub widoczna naklejka z numerem rejestracyjnym.",
  },
];

const companyPhotoPresets = {
  fgs: [
    "fgs-vehicle-diagonal-before",
    "fgs-damaged-glass-marked-damage",
    "fgs-damage-close-up",
    "fgs-vin-plate",
    "fgs-vehicle-diagonal-after",
    "fgs-new-glass-manufacturer-with-registration",
  ],
  szybex: [
    "szybex-front-right-damaged-before",
    "szybex-damage-location",
    "vin",
    "szybex-glass-logo-before-installation",
    "szybex-glass-logo-after-installation",
    "szybex-whole-glass-before-replacement",
    "szybex-whole-glass-after-replacement",
    "szybex-marked-chip-or-crack",
    "szybex-vehicle-front",
  ],
};

const initialRequiredPhotos = photoOptions.reduce((accumulator, option) => {
  accumulator[option.id] = false;
  return accumulator;
}, {});

function applyCompanyPreset(selectedCompany, currentRequiredPhotos) {
  const presetIds = companyPhotoPresets[selectedCompany] || [];
  const nextState = { ...currentRequiredPhotos };

  photoOptions.forEach((option) => {
    const isCompanySpecificOption =
      option.id.startsWith("fgs-") || option.id.startsWith("szybex-");

    if (isCompanySpecificOption || option.id === "vin") {
      nextState[option.id] = presetIds.includes(option.id);
    }
  });

  return nextState;
}

function CreateOrder() {
  const location = useLocation();
  const navigate = useNavigate();
  const commission = location.state?.commission || null;
  const commissionId = commission?.id || null;

  const [registrationNumber, setRegistrationNumber] = useState("");
  const [carBrand, setCarBrand] = useState("");
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [employeesError, setEmployeesError] = useState("");
  const [company, setCompany] = useState("");
  const [requiredPhotos, setRequiredPhotos] = useState(initialRequiredPhotos);
  const [isCustomSelected, setIsCustomSelected] = useState(false);
  const [customRequirement, setCustomRequirement] = useState("");
  const [customCompany, setCustomCompany] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedEmployee = employees.find(
    (employee) => employee.id === selectedEmployeeId,
  );

  const buildSpecification = () => {
    const specification = photoOptions
      .filter((option) => requiredPhotos[option.id])
      .map((option) => ({
        id: option.id,
        label: option.label,
        description: option.description,
        required: true,
      }));

    if (isCustomSelected && customRequirement.trim()) {
      specification.push({
        id: "custom",
        label: "Inna pozycja",
        description: customRequirement.trim(),
        required: true,
      });
    }

    return specification;
  };

  const selectedSpecification = buildSpecification();

  useEffect(() => {
    fetch(`${API_URL}/users/employees`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message || "Nie udalo sie pobrac listy pracownikow.",
          );
        }

        return data;
      })
      .then((data) => {
        setEmployees(data);
        setEmployeesError("");
        setSelectedEmployeeId((current) => current || data[0]?.id || "");
      })
      .catch((error) => {
        console.error("Blad podczas pobierania pracownikow:", error);
        setEmployees([]);
        setEmployeesError(error.message);
      });
  }, []);

  const handlePhotoTileToggle = (photoId) => {
    setRequiredPhotos((current) => ({
      ...current,
      [photoId]: !current[photoId],
    }));
  };

  const handleCompanyChange = (event) => {
    const nextCompany = event.target.value;

    setCompany(nextCompany);
    setRequiredPhotos((current) => applyCompanyPreset(nextCompany, current));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");

    const specification = selectedSpecification;
    const trimmedRegistrationNumber = registrationNumber.trim();
    const trimmedCarBrand = carBrand.trim();
    const resolvedCompany =
      company === "inne" ? customCompany.trim() : company.trim();

    if (!trimmedRegistrationNumber && !trimmedCarBrand) {
      setSubmitError("Podaj numer rejestracyjny lub marke samochodu.");
      return;
    }

    if (!selectedEmployeeId) {
      setSubmitError("Wybierz pracownika do przypisania.");
      return;
    }

    if (!resolvedCompany) {
      setSubmitError("Wybierz firme dla tego zlecenia.");
      return;
    }

    if (isCustomSelected && !customRequirement.trim()) {
      setSubmitError("Uzupelnij opis dla opcji Inna pozycja.");
      return;
    }

    if (!specification.length) {
      setSubmitError("Dodaj przynajmniej jedno wymagane zdjecie do zlecenia.");
      return;
    }

    const payload = {
      title: `Zlecenie dla pojazdu ${trimmedRegistrationNumber || trimmedCarBrand}`,
      registrationNumber: trimmedRegistrationNumber,
      carBrand: trimmedCarBrand,
      assignedEmployeeId: selectedEmployeeId,
      specification,
      status: "assigned",
      client: resolvedCompany,
      location: "Do uzupelnienia",
      dueDate: new Date().toISOString().slice(0, 10),
      notes: "Zlecenie przypisane przez administratora.",
    };

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Nie udalo sie zapisac zlecenia.");
      }

      alert("Zlecenie zostalo utworzone i przypisane do pracownika.");
      navigate("/admin");
    } catch (error) {
      console.error("Blad podczas zapisywania zlecenia:", error);
      setSubmitError(error.message || "Nie udalo sie zapisac zlecenia.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      sx={{ maxWidth: 1360, mx: "auto", mt: 4, px: { xs: 2, md: 3 }, pb: 3 }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: { xs: 2, md: 3 },
          alignItems: "flex-start",
        }}
      >
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ flex: "1 1 auto", minWidth: 0 }}
        >
          <Paper elevation={3} sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="overline" color="error">
              Formularz administratora
            </Typography>
            <Typography variant="h4" sx={{ mb: 1 }}>
              Utworz nowe zlecenie
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Okresl dane zlecenia i zaznacz, jakie zdjecia pracownik bedzie
              musial dodac w specyfikacji.
            </Typography>

            <TextField
              fullWidth
              label="Numer rejestracyjny"
              value={registrationNumber}
              onChange={(event) => setRegistrationNumber(event.target.value)}
              margin="normal"
              helperText="Wypelnij numer rejestracyjny albo marke samochodu."
            />

            <Autocomplete
              freeSolo
              options={carBrands}
              value={carBrand}
              onChange={(_, nextValue) => setCarBrand(nextValue || "")}
              onInputChange={(_, nextInputValue) => setCarBrand(nextInputValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  label="Marka samochodu"
                  margin="normal"
                  placeholder="Wyszukaj albo wpisz marke"
                  helperText="Nie zostawiaj obu pol pustych."
                />
              )}
            />

            <FormControl fullWidth margin="normal">
              <InputLabel id="assigned-employee-label">
                Przypisz pracownika
              </InputLabel>
              <Select
                labelId="assigned-employee-label"
                value={selectedEmployeeId}
                label="Przypisz pracownika"
                onChange={(event) => setSelectedEmployeeId(event.target.value)}
              >
                {employees.length ? (
                  employees.map((employee) => (
                    <MenuItem key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.lastName ?? ""}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem value="" disabled>
                    Brak pracownikow do przypisania
                  </MenuItem>
                )}
              </Select>
            </FormControl>

            <FormControl fullWidth margin="normal">
              <InputLabel id="company-label">Firma</InputLabel>
              <Select
                labelId="company-label"
                value={company}
                label="Firma"
                onChange={handleCompanyChange}
              >
                {companyOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option.toUpperCase()}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {company === "inne" ? (
              <TextField
                fullWidth
                label="Wpisz nazwe firmy"
                value={customCompany}
                onChange={(event) => setCustomCompany(event.target.value)}
                margin="normal"
              />
            ) : null}

            {employeesError ? (
              <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                {employeesError}
              </Typography>
            ) : null}

            {selectedEmployee ? (
              <Paper
                variant="outlined"
                sx={{
                  mt: 2,
                  p: 2,
                  borderRadius: 3,
                  backgroundColor: "#fff8f5",
                  borderColor: "#ffd7c7",
                }}
              >
                <Typography fontWeight={700}>Przypisanie zlecenia</Typography>
                <Typography color="text.secondary">
                  Tworzysz zadanie dla pracownika {selectedEmployee.firstName}{" "}
                  {selectedEmployee.lastName ?? ""}. Po zapisaniu formularza
                  zlecenie zostanie przypisane do tego konta
                  {company
                    ? ` dla firmy ${(company === "inne"
                        ? customCompany.trim()
                        : company
                      ).toUpperCase()}.`
                    : "."}
                </Typography>
              </Paper>
            ) : null}

            <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
              Wymagane zdjecia
            </Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>
              Kliknij wiersz albo przycisk, aby zaznaczyc wymagane zdjecie.
            </Typography>
            <TableContainer
              component={Paper}
              sx={{
                borderRadius: 3,
                border: "1px solid #d7e3f0",
                background:
                  "linear-gradient(180deg, rgba(250,252,255,0.98) 0%, rgba(244,248,252,0.98) 100%)",
                boxShadow: "0 18px 45px rgba(15, 23, 42, 0.08)",
                overflow: "hidden",
              }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow
                    sx={{
                      background:
                        "linear-gradient(90deg, #991b1b 0%, #7f1d1d 100%)",
                      "& th": {
                        borderBottom: "1px solid rgba(248, 113, 113, 0.22)",
                        fontWeight: 700,
                        color: "#ffe4e6",
                        letterSpacing: "0.02em",
                      },
                    }}
                  >
                    <TableCell sx={{ width: 90 }}>Status</TableCell>
                    <TableCell>Nazwa</TableCell>
                    <TableCell
                      sx={{ display: { xs: "none", md: "table-cell" } }}
                    >
                      Opis
                    </TableCell>
                    <TableCell align="right" sx={{ width: 130 }}>
                      Wybor
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {photoOptions.map((option) => {
                    const isSelected = requiredPhotos[option.id];

                    return (
                      <TableRow
                        key={option.id}
                        hover
                        onClick={() => handlePhotoTileToggle(option.id)}
                        sx={{
                          cursor: "pointer",
                          background: isSelected
                            ? "linear-gradient(90deg, rgba(248, 113, 113, 0.14) 0%, rgba(239, 68, 68, 0.08) 100%)"
                            : "rgba(255,255,255,0.92)",
                          transition:
                            "background-color 0.18s ease, transform 0.18s ease",
                          "&:hover": {
                            background: isSelected
                              ? "linear-gradient(90deg, rgba(248, 113, 113, 0.20) 0%, rgba(239, 68, 68, 0.12) 100%)"
                              : "rgba(241, 245, 249, 0.92)",
                          },
                          "& td": {
                            borderBottom: "1px solid #e2e8f0",
                          },
                        }}
                      >
                        <TableCell>
                          <Box
                            sx={{
                              width: "fit-content",
                              px: 1,
                              py: 0.35,
                              borderRadius: 999,
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              background: isSelected
                                ? "linear-gradient(90deg, #dc2626 0%, #b91c1c 100%)"
                                : "#fee2e2",
                              color: isSelected ? "#ffffff" : "#7f1d1d",
                              boxShadow: isSelected
                                ? "0 8px 18px rgba(220, 38, 38, 0.18)"
                                : "none",
                            }}
                          >
                            {isSelected ? "OK" : "FOTO"}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography
                            sx={{ fontWeight: 700, fontSize: "0.92rem" }}
                          >
                            {option.label}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              display: { xs: "block", md: "none" },
                              fontSize: "0.78rem",
                              mt: 0.5,
                            }}
                          >
                            {option.description}
                          </Typography>
                        </TableCell>
                        <TableCell
                          sx={{ display: { xs: "none", md: "table-cell" } }}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ fontSize: "0.8rem", lineHeight: 1.4 }}
                          >
                            {option.description}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            type="button"
                            size="small"
                            variant={isSelected ? "contained" : "outlined"}
                            color={isSelected ? "error" : "inherit"}
                            onClick={(event) => {
                              event.stopPropagation();
                              handlePhotoTileToggle(option.id);
                            }}
                            sx={{
                              minWidth: 92,
                              borderRadius: 999,
                              textTransform: "none",
                              borderColor: isSelected
                                ? "transparent"
                                : "#c7d2e0",
                              color: isSelected ? "#ffffff" : "#334155",
                              background: isSelected
                                ? "linear-gradient(90deg, #dc2626 0%, #b91c1c 100%)"
                                : "#ffffff",
                              boxShadow: isSelected
                                ? "0 10px 20px rgba(220, 38, 38, 0.2)"
                                : "none",
                              "&:hover": {
                                borderColor: isSelected
                                  ? "transparent"
                                  : "#fca5a5",
                                background: isSelected
                                  ? "linear-gradient(90deg, #b91c1c 0%, #991b1b 100%)"
                                  : "#f8fafc",
                              },
                            }}
                          >
                            {isSelected ? "Zaznaczone" : "Zaznacz"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow
                    hover
                    onClick={() => setIsCustomSelected((current) => !current)}
                    sx={{
                      cursor: "pointer",
                      background: isCustomSelected
                        ? "linear-gradient(90deg, rgba(248, 113, 113, 0.14) 0%, rgba(239, 68, 68, 0.10) 100%)"
                        : "rgba(255,255,255,0.92)",
                      "&:hover": {
                        background: isCustomSelected
                          ? "linear-gradient(90deg, rgba(248, 113, 113, 0.20) 0%, rgba(239, 68, 68, 0.14) 100%)"
                          : "rgba(241, 245, 249, 0.92)",
                      },
                      "& td": {
                        borderBottom: "none",
                      },
                    }}
                  >
                    <TableCell>
                      <Box
                        sx={{
                          width: "fit-content",
                          px: 1,
                          py: 0.35,
                          borderRadius: 999,
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          background: isCustomSelected
                            ? "linear-gradient(90deg, #dc2626 0%, #b91c1c 100%)"
                            : "#fee2e2",
                          color: isCustomSelected ? "#ffffff" : "#7f1d1d",
                        }}
                      >
                        {isCustomSelected ? "OK" : "DODAJ"}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 700, fontSize: "0.92rem" }}>
                        Inna pozycja
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          display: { xs: "block", md: "none" },
                          fontSize: "0.78rem",
                          mt: 0.5,
                        }}
                      >
                        Dodaj wlasny typ zdjecia, jesli firma wymaga dodatkowej
                        dokumentacji.
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{ display: { xs: "none", md: "table-cell" } }}
                    >
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontSize: "0.8rem", lineHeight: 1.4 }}
                      >
                        Dodaj wlasny typ zdjecia, jesli firma wymaga dodatkowej
                        dokumentacji.
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        type="button"
                        size="small"
                        variant={isCustomSelected ? "contained" : "outlined"}
                        color={isCustomSelected ? "error" : "inherit"}
                        onClick={(event) => {
                          event.stopPropagation();
                          setIsCustomSelected((current) => !current);
                        }}
                        sx={{
                          minWidth: 92,
                          borderRadius: 999,
                          textTransform: "none",
                          borderColor: isCustomSelected
                            ? "transparent"
                            : "#c7d2e0",
                          color: isCustomSelected ? "#ffffff" : "#334155",
                          background: isCustomSelected
                            ? "linear-gradient(90deg, #dc2626 0%, #b91c1c 100%)"
                            : "#ffffff",
                          boxShadow: isCustomSelected
                            ? "0 10px 20px rgba(220, 38, 38, 0.18)"
                            : "none",
                          "&:hover": {
                            borderColor: isCustomSelected
                              ? "transparent"
                              : "#fca5a5",
                            background: isCustomSelected
                              ? "linear-gradient(90deg, #b91c1c 0%, #991b1b 100%)"
                              : "#f8fafc",
                          },
                        }}
                      >
                        {isCustomSelected ? "Zaznaczone" : "Dodaj"}
                      </Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            {isCustomSelected ? (
              <TextField
                fullWidth
                label="Opisz dodatkowe wymaganie"
                value={customRequirement}
                onChange={(event) => setCustomRequirement(event.target.value)}
                margin="normal"
                multiline
                minRows={3}
                placeholder="Np. zdjecie uszkodzonego lusterka, dokumentu pojazdu albo konkretnego elementu wnętrza."
              />
            ) : null}

            {submitError ? (
              <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                {submitError}
              </Typography>
            ) : null}

            <Box
              sx={{
                mt: 3,
                display: "flex",
                gap: 2,
                justifyContent: "flex-end",
                flexWrap: "wrap",
              }}
            >
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => navigate("/admin")}
              >
                Wroc do panelu
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="error"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Zapisywanie..." : "Zapisz zlecenie"}
              </Button>
            </Box>
          </Paper>
        </Box>

        <Box
          sx={{
            width: { xs: "100%", md: 300, lg: 320 },
            flexShrink: 0,
            position: { xs: "static", md: "sticky" },
            top: { md: 20 },
            alignSelf: "flex-start",
          }}
        >
          <Box sx={{ display: "grid", gap: 2 }}>
            <Card elevation={3} sx={{ borderRadius: 4 }}>
              <CardContent>
                <Typography variant="h6">Powiazana wiadomosc</Typography>
                {commission ? (
                  <>
                    <Typography variant="subtitle2" color="text.secondary">
                      Od: {commission.from}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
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
                  <Typography variant="body2" color="text.secondary">
                    Formularz mozna wypelnic recznie albo uruchomic go z listy
                    wiadomosci w panelu administratora.
                  </Typography>
                )}
              </CardContent>
            </Card>

            <Card
              elevation={0}
              sx={{
                borderRadius: 4,
                border: "1px solid #d7e3f0",
                background:
                  "linear-gradient(180deg, rgba(250,252,255,0.98) 0%, rgba(241,245,249,0.98) 100%)",
                boxShadow: "0 16px 38px rgba(15, 23, 42, 0.08)",
              }}
            >
              <CardContent>
                <Typography
                  variant="overline"
                  sx={{ color: "#0284c7", fontWeight: 700 }}
                >
                  Podsumowanie
                </Typography>
                <Typography variant="h6" sx={{ mb: 0.5 }}>
                  Zaznaczone pozycje
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  Wybrano {selectedSpecification.length}{" "}
                  {selectedSpecification.length === 1 ? "pozycje" : "pozycji"}.
                </Typography>

                <Box
                  sx={{
                    maxHeight: { xs: 320, md: 420 },
                    overflowY: "auto",
                    pr: 0.5,
                    minHeight: 0,
                    scrollbarWidth: "thin",
                  }}
                >
                  {selectedSpecification.length ? (
                    <Box sx={{ display: "grid", gap: 1 }}>
                      {selectedSpecification.map((item, index) => (
                        <Paper
                          key={item.id}
                          variant="outlined"
                          sx={{
                            p: 1.25,
                            borderRadius: 3,
                            borderColor: "#dbe7f3",
                            backgroundColor: "rgba(255,255,255,0.9)",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 1,
                            }}
                          >
                            <Box
                              sx={{
                                minWidth: 26,
                                height: 26,
                                borderRadius: 999,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background:
                                  "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)",
                                color: "#ffffff",
                                fontSize: "0.74rem",
                                fontWeight: 700,
                                flexShrink: 0,
                              }}
                            >
                              {index + 1}
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography
                                sx={{ fontWeight: 700, fontSize: "0.9rem" }}
                              >
                                {item.label}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                  fontSize: "0.78rem",
                                  mt: 0.35,
                                  lineHeight: 1.4,
                                }}
                              >
                                {item.description}
                              </Typography>
                            </Box>
                          </Box>
                        </Paper>
                      ))}
                    </Box>
                  ) : (
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        borderRadius: 3,
                        borderStyle: "dashed",
                        borderColor: "#cbd5e1",
                        backgroundColor: "rgba(255,255,255,0.75)",
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Tutaj pojawi sie lista zaznaczonych zdjec po wybraniu
                        pozycji w tabeli.
                      </Typography>
                    </Paper>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default CreateOrder;
