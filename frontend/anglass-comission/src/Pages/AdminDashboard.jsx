import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import CommisionTable from "../Components/CommisionTable/CommisionTable.jsx";
import { API_URL } from "../config/api";

const statusColorMap = {
  assigned: "error",
  "w-trakcie": "warning",
  delivered: "success",
  completed: "success",
};

const statusLabelMap = {
  assigned: "Przypisane",
  "w-trakcie": "W trakcie",
  delivered: "Dostarczone",
  completed: "Zakonczone",
};

function AdminDashboard() {
  const navigate = useNavigate();
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [employees, setEmployees] = useState([]);
  const [employeesError, setEmployeesError] = useState("");
  const [orders, setOrders] = useState([]);
  const [ordersError, setOrdersError] = useState("");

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
        setSelectedEmployee((current) => current || data[0]?.id || "");
      })
      .catch((error) => {
        console.error("Blad podczas pobierania pracownikow:", error);
        setEmployees([]);
        setEmployeesError(error.message);
      });
  }, []);

  useEffect(() => {
    if (!selectedEmployee) {
      setOrders([]);
      return;
    }

    fetch(`${API_URL}/orders/employee/${selectedEmployee}`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.message || "Nie udalo sie pobrac zlecen pracownika.");
        }

        return data;
      })
      .then((data) => {
        setOrders(data);
        setOrdersError("");
      })
      .catch((error) => {
        console.error("Blad podczas pobierania zlecen pracownika:", error);
        setOrders([]);
        setOrdersError(error.message);
      });
  }, [selectedEmployee]);

  const selectedEmployeeData = useMemo(
    () => employees.find((employee) => employee.id === selectedEmployee) ?? null,
    [employees, selectedEmployee],
  );

  const assignedOrders = useMemo(() => orders, [orders]);

  return (
    <Stack spacing={3} sx={{ p: { xs: 2, md: 4 } }}>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
        >
          <Box>
            <Typography variant="overline" color="error">
              Panel administratora
            </Typography>
            <Typography variant="h4" sx={{ mb: 1 }}>
              Centrum zarzadzania zleceniami
            </Typography>
            <Typography color="text.secondary">
              Tutaj tworzysz nowe zlecenia i sprawdzasz, ktory pracownik ma
              aktualnie przypisane konkretne zadania.
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="error"
            size="large"
            onClick={() => navigate("/admin/orders/new")}
          >
            Utworz zlecenie
          </Button>
        </Stack>
      </Paper>

      <Paper elevation={3} sx={{ p: 3, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h5" sx={{ mb: 1 }}>
              Przypisane zlecenia pracownika
            </Typography>
            <Typography color="text.secondary">
              Wybierz pracownika z listy, aby zobaczyc wszystkie zlecenia
              przypisane do tej osoby.
            </Typography>
          </Box>

          <FormControl fullWidth>
            <InputLabel id="employee-select-label">Pracownik</InputLabel>
            <Select
              labelId="employee-select-label"
              value={selectedEmployee}
              label="Pracownik"
              onChange={(event) => setSelectedEmployee(event.target.value)}
            >
              {employees.length ? (
                employees.map((employee) => (
                  <MenuItem key={employee.id} value={employee.id}>
                    {employee.firstName} {employee.lastName ?? ""}
                  </MenuItem>
                ))
              ) : (
                <MenuItem value="" disabled>
                  Brak pracownikow do wyswietlenia
                </MenuItem>
              )}
            </Select>
          </FormControl>

          {employeesError ? (
            <Paper
              variant="outlined"
              sx={{
                p: 3,
                borderRadius: 3,
                backgroundColor: "#fff8f8",
                borderColor: "#ffd7d7",
              }}
            >
              <Typography variant="h6" sx={{ mb: 1 }}>
                Nie mozna pobrac pracownikow
              </Typography>
              <Typography color="text.secondary">{employeesError}</Typography>
            </Paper>
          ) : selectedEmployeeData ? (
            <Stack spacing={2}>
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 3,
                  backgroundColor: "#fafbfc",
                  borderColor: "#e5e8ef",
                }}
              >
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Wybrany pracownik
                </Typography>
                <Stack spacing={1}>
                  <Typography>
                    Imie i nazwisko: {selectedEmployeeData.firstName}{" "}
                    {selectedEmployeeData.lastName ?? ""}
                  </Typography>
                  <Typography>E-mail: {selectedEmployeeData.email}</Typography>
                  <Typography>
                    Liczba przypisanych zlecen: {assignedOrders.length}
                  </Typography>
                </Stack>
              </Paper>

              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 3,
                  backgroundColor: "#fafbfc",
                  borderColor: "#e5e8ef",
                }}
              >
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Zlecenia przypisane do pracownika
                </Typography>

                {ordersError ? (
                  <Typography color="error" sx={{ mb: 2 }}>
                    {ordersError}
                  </Typography>
                ) : null}

                {assignedOrders.length ? (
                  <Stack spacing={2}>
                    {assignedOrders.map((order) => (
                      <Paper
                        key={order.id}
                        variant="outlined"
                        sx={{
                          p: 2,
                          borderRadius: 3,
                          cursor: "pointer",
                          borderColor: order.hasUploads ? "#7acb90" : undefined,
                          boxShadow: order.hasUploads
                            ? "0 0 0 1px rgba(76, 175, 80, 0.16)"
                            : "none",
                        }}
                        onClick={() => navigate(`/admin/orders/${order.id}`)}
                      >
                        <Stack spacing={1}>
                          <Stack
                            direction={{ xs: "column", md: "row" }}
                            justifyContent="space-between"
                            spacing={1}
                          >
                            <Box>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Typography fontWeight={700}>{order.title}</Typography>
                                {order.hasUploads ? (
                                  <Box
                                    sx={{
                                      width: 10,
                                      height: 10,
                                      borderRadius: "50%",
                                      bgcolor: "#2e7d32",
                                      boxShadow: "0 0 0 4px rgba(46, 125, 50, 0.12)",
                                      flexShrink: 0,
                                    }}
                                  />
                                ) : null}
                              </Stack>
                              <Typography color="text.secondary">
                                Numer rej.: {order.registrationNumber || "Brak"}
                              </Typography>
                            </Box>
                            <Chip
                              size="small"
                              label={statusLabelMap[order.status] ?? order.status ?? "Przypisane"}
                              color={statusColorMap[order.status] ?? "default"}
                            />
                          </Stack>
                          <Typography color="text.secondary">
                            Termin: {order.dueDate || "Brak terminu"}
                          </Typography>
                          <Typography color="text.secondary">
                            Klient: {order.client || "Brak klienta"}
                          </Typography>
                          <Typography color="text.secondary">
                            Liczba pozycji w specyfikacji: {order.specification?.length || 0}
                          </Typography>
                          {order.hasUploads ? (
                            <Typography sx={{ color: "#2e7d32", fontWeight: 700 }}>
                              Pracownik doslal zdjecia do tego zlecenia.
                            </Typography>
                          ) : null}
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                ) : (
                  <Typography color="text.secondary">
                    Ten pracownik nie ma obecnie przypisanych zlecen.
                  </Typography>
                )}
              </Paper>
            </Stack>
          ) : (
            <Paper
              variant="outlined"
              sx={{
                p: 3,
                borderRadius: 3,
                backgroundColor: "#fafbfc",
                borderColor: "#e5e8ef",
              }}
            >
              <Typography variant="h6" sx={{ mb: 1 }}>
                Brak wybranego pracownika
              </Typography>
              <Typography color="text.secondary">
                Gdy pojawia sie pracownicy w bazie, bedziesz mogl ich tutaj
                przegladac.
              </Typography>
            </Paper>
          )}
        </Stack>
      </Paper>

      <Paper elevation={3} sx={{ p: 3, borderRadius: 4 }}>
        <Typography variant="h5" sx={{ mb: 1 }}>
          Wiadomosci do utworzenia zlecen
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Z tej listy mozesz wejsc do formularza i zalozyc nowe zlecenie.
        </Typography>
        <CommisionTable />
      </Paper>
    </Stack>
  );
}

export default AdminDashboard;
