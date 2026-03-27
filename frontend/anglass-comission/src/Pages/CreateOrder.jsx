import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Checkbox from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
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

const companyOptions = ["fbg", "szybex", "securit", "pilkington", "inne"];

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
  const [requiredPhotos, setRequiredPhotos] = useState({
    front: false,
    rear: false,
    leftSide: false,
    rightSide: false,
    vin: false,
    custom: false,
  });
  const [customRequirement, setCustomRequirement] = useState("");
  const [customCompany, setCustomCompany] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedEmployee = employees.find(
    (employee) => employee.id === selectedEmployeeId,
  );

  const buildSpecification = () => {
    const specification = [];

    if (requiredPhotos.front) {
      specification.push({
        id: "front",
        label: "Przod pojazdu",
        description: "Zdjecie przodu pojazdu.",
        required: true,
      });
    }

    if (requiredPhotos.rear) {
      specification.push({
        id: "rear",
        label: "Tyl pojazdu",
        description: "Zdjecie tylu pojazdu.",
        required: true,
      });
    }

    if (requiredPhotos.leftSide) {
      specification.push({
        id: "left-side",
        label: "Lewy bok",
        description: "Zdjecie lewego boku pojazdu.",
        required: true,
      });
    }

    if (requiredPhotos.rightSide) {
      specification.push({
        id: "right-side",
        label: "Prawy bok",
        description: "Zdjecie prawego boku pojazdu.",
        required: true,
      });
    }

    if (requiredPhotos.vin) {
      specification.push({
        id: "vin",
        label: "Tabliczka VIN",
        description: "Czytelne zdjecie numeru VIN.",
        required: true,
      });
    }

    if (requiredPhotos.custom && customRequirement.trim()) {
      specification.push({
        id: "custom",
        label: "Inna pozycja",
        description: customRequirement.trim(),
        required: true,
      });
    }

    return specification;
  };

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

  const handleCheckboxChange = (event) => {
    setRequiredPhotos((current) => ({
      ...current,
      [event.target.name]: event.target.checked,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");

    const specification = buildSpecification();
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

    if (requiredPhotos.custom && !customRequirement.trim()) {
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
    <Box sx={{ maxWidth: 1100, mx: "auto", mt: 4, p: 2 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
        }}
      >
        <Box component="form" onSubmit={handleSubmit} sx={{ flex: 1 }}>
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
                onChange={(event) => setCompany(event.target.value)}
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
                <Typography fontWeight={700}>
                  Przypisanie zlecenia
                </Typography>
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
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    name="front"
                    checked={requiredPhotos.front}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Przod pojazdu"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="rear"
                    checked={requiredPhotos.rear}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Tyl pojazdu"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="leftSide"
                    checked={requiredPhotos.leftSide}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Lewy bok"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="rightSide"
                    checked={requiredPhotos.rightSide}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Prawy bok"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="vin"
                    checked={requiredPhotos.vin}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Tabliczka VIN"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="custom"
                    checked={requiredPhotos.custom}
                    onChange={handleCheckboxChange}
                  />
                }
                label="Inna pozycja"
              />
            </FormGroup>

            {requiredPhotos.custom ? (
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
              <Button variant="outlined" color="inherit" onClick={() => navigate("/admin")}>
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

        <Box sx={{ width: { xs: "100%", md: 340 } }}>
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
        </Box>
      </Box>
    </Box>
  );
}

export default CreateOrder;
