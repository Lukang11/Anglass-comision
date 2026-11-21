import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import CommisionTable from "../Components/CommisionTable/CommisionTable.jsx";
import { API_URL } from "../config/api";

const statusColorMap = {
  created: "info",
  assigned: "error",
  "w-trakcie": "warning",
  delivered: "success",
  completed: "success",
};

const statusLabelMap = {
  created: "Utworzone",
  assigned: "Przypisane",
  "w-trakcie": "W trakcie",
  delivered: "Dostarczone",
  completed: "Zakonczone",
};

const isOrderClosed = (order) =>
  ["delivered", "completed"].includes(order?.status) || Boolean(order?.hasUploads);

function AdminDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [employees, setEmployees] = useState([]);
  const [employeesError, setEmployeesError] = useState("");
  const [orders, setOrders] = useState([]);
  const [ordersError, setOrdersError] = useState("");
  const [isOrderUpdateBannerVisible, setIsOrderUpdateBannerVisible] =
    useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [allOrders, setAllOrders] = useState([]);
  const [allOrdersError, setAllOrdersError] = useState("");
  const previousOrdersRef = useRef([]);
  const isAllOrdersView = searchParams.get("view") === "all";

  const playOrderUpdateSound = useCallback(() => {
    try {
      const AudioConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioConstructor) {
        return;
      }

      const audioContext = new AudioConstructor();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = "triangle";
      oscillator.frequency.value = 660;
      gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.12,
        audioContext.currentTime + 0.025,
      );
      gainNode.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + 0.3,
      );

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.3);
      oscillator.onended = () => {
        audioContext.close().catch(() => undefined);
      };
    } catch (_error) {
      console.warn("Nie udalo sie odtworzyc dzwieku aktualizacji zlecenia.");
    }
  }, []);

  const hasOrdersChanged = useCallback((previousOrders, nextOrders) => {
    if (previousOrders.length !== nextOrders.length) {
      return true;
    }

    return previousOrders.some((previousOrder, index) => {
      const nextOrder = nextOrders[index];

      if (!nextOrder || previousOrder.id !== nextOrder.id) {
        return true;
      }

      return JSON.stringify(previousOrder) !== JSON.stringify(nextOrder);
    });
  }, []);

  const refreshEmployeeOrders = useCallback(
    (employeeId) => {
      if (!employeeId) {
        previousOrdersRef.current = [];
        setOrders([]);
        setOrdersError("");
        return;
      }

      fetch(`${API_URL}/orders/employee/${employeeId}`)
        .then(async (response) => {
          const data = await response.json().catch(() => null);

          if (!response.ok) {
            throw new Error(
              data?.message || "Nie udalo sie pobrac zlecen pracownika.",
            );
          }

          return data;
        })
        .then((data) => {
          const nextOrders = Array.isArray(data) ? data : [];

          if (previousOrdersRef.current.length === 0) {
            previousOrdersRef.current = nextOrders;
            setOrders(nextOrders);
            setOrdersError("");
            return;
          }

          const hasChanges = hasOrdersChanged(
            previousOrdersRef.current,
            nextOrders,
          );

          if (hasChanges) {
            playOrderUpdateSound();
            setIsOrderUpdateBannerVisible(true);
          }

          previousOrdersRef.current = nextOrders;
          setOrders(nextOrders);
          setOrdersError("");
        })
        .catch((error) => {
          console.error("Blad podczas pobierania zlecen pracownika:", error);
          setOrders([]);
          setOrdersError(error.message);
        });
    },
    [hasOrdersChanged, playOrderUpdateSound],
  );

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
    if (!isAllOrdersView || !employees.length) {
      setAllOrders([]);
      setAllOrdersError("");
      return;
    }

    let isMounted = true;

    Promise.all(
      employees.map(async (employee) => {
        const response = await fetch(
          `${API_URL}/orders/employee/${employee.id}`,
        );
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message || "Nie udalo sie pobrac zlecen pracownika.",
          );
        }

        return (Array.isArray(data) ? data : []).map((order) => ({
          ...order,
          employeeName:
            `${employee.firstName} ${employee.lastName ?? ""}`.trim(),
        }));
      }),
    )
      .then((results) => {
        if (!isMounted) {
          return;
        }

        setAllOrders(results.flat());
        setAllOrdersError("");
      })
      .catch((error) => {
        console.error("Blad podczas pobierania wszystkich zlecen:", error);
        if (isMounted) {
          setAllOrders([]);
          setAllOrdersError(
            error.message || "Nie udalo sie pobrac wszystkich zlecen.",
          );
        }
      });

    return () => {
      isMounted = false;
    };
  }, [employees, isAllOrdersView]);

  useEffect(() => {
    if (!selectedEmployee) {
      previousOrdersRef.current = [];
      setOrders([]);
      return;
    }

    previousOrdersRef.current = [];
    refreshEmployeeOrders(selectedEmployee);

    const intervalId = window.setInterval(() => {
      refreshEmployeeOrders(selectedEmployee);
    }, 8000);

    return () => window.clearInterval(intervalId);
  }, [selectedEmployee, refreshEmployeeOrders]);

  const selectedEmployeeData = useMemo(
    () =>
      employees.find((employee) => employee.id === selectedEmployee) ?? null,
    [employees, selectedEmployee],
  );

  const assignedOrders = useMemo(() => orders, [orders]);

  const adminStats = useMemo(() => {
    const currentOrders = isAllOrdersView ? allOrders : assignedOrders;
    const reviewCount = currentOrders.filter((order) => order.hasUploads).length;

    return {
      totalEmployees: employees.length,
      activeOrders: currentOrders.length,
      needsReview: reviewCount,
    };
  }, [allOrders, assignedOrders, employees.length, isAllOrdersView]);

  const filteredAllOrders = useMemo(() => {
    if (!selectedDate) {
      return allOrders;
    }

    return allOrders.filter((order) => order.dueDate === selectedDate);
  }, [allOrders, selectedDate]);

  const groupedOrders = useMemo(() => {
    const openOrders = [];
    const closedOrders = [];

    filteredAllOrders.forEach((order) => {
      const isClosed = isOrderClosed(order);
      if (isClosed) {
        closedOrders.push(order);
        return;
      }

      openOrders.push(order);
    });

    return { openOrders, closedOrders };
  }, [filteredAllOrders]);

  const filteredAssignedOrders = useMemo(() => {
    if (!selectedDate) {
      return assignedOrders;
    }

    return assignedOrders.filter((order) => order.dueDate === selectedDate);
  }, [assignedOrders, selectedDate]);

  const groupedAssignedOrders = useMemo(() => {
    const openOrders = [];
    const closedOrders = [];

    filteredAssignedOrders.forEach((order) => {
      const isClosed = isOrderClosed(order);
      if (isClosed) {
        closedOrders.push(order);
        return;
      }

      openOrders.push(order);
    });

    return { openOrders, closedOrders };
  }, [filteredAssignedOrders]);

  useEffect(() => {
    if (!isOrderUpdateBannerVisible) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setIsOrderUpdateBannerVisible(false);
    }, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [isOrderUpdateBannerVisible]);

  return (
    <Stack spacing={3} sx={{ p: { xs: 2, md: 4 }, background: "#f5f7fb" }}>
      {isOrderUpdateBannerVisible ? (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 3,
            background: "linear-gradient(135deg, #eef4ff 0%, #e8f5f1 100%)",
            border: "1px solid #cfe1ff",
            boxShadow: "0 12px 28px rgba(79, 70, 229, 0.06)",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: "#4f46e5",
                  boxShadow: "0 0 0 6px rgba(79, 70, 229, 0.12)",
                }}
              />
              <Typography sx={{ fontWeight: 700, color: "#1e3a8a" }}>
                Przyszlo nowe zlecenie lub zlecenie zostalo zaktualizowane.
              </Typography>
            </Stack>
            <Chip label="LIVE" sx={{ bgcolor: "#e0e7ff", color: "#3730a3", fontWeight: 700 }} size="small" />
          </Stack>
        </Paper>
      ) : null}

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3.5 },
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
            <Typography variant="overline" sx={{ letterSpacing: 1.5, color: "#4f46e5", fontWeight: 700 }}>
              PANEL ADMINISTRATORA
            </Typography>
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
              {isAllOrdersView ? "Wszystkie zlecenia" : "Centrum zarzadzania"}
            </Typography>
            <Typography sx={{ color: "#475569", maxWidth: 620 }}>
              {isAllOrdersView
                ? "Przegladaj wszystkie zlecenia wszystkich pracownikow z filtrem po dacie."
                : "Tworzysz zlecenia, monitorujesz wykonanie i szybko reagujesz, gdy pracownik doda materialy lub zmieni status."}
            </Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            {isAllOrdersView ? (
              <Button
                variant="outlined"
                sx={{
                  color: "#1f2937",
                  borderColor: "#cbd5e1",
                  bgcolor: "#fff",
                  px: 2.5,
                }}
                size="large"
                onClick={() => {
                  setSearchParams({});
                  setSelectedDate("");
                }}
              >
                Powrot do pracownika
              </Button>
            ) : null}
            <Button
              variant="contained"
              size="large"
              sx={{
                bgcolor: "#4f46e5",
                color: "#fff",
                px: 2.5,
                "&:hover": { bgcolor: "#4338ca" },
              }}
              onClick={() => navigate("/admin/orders/new")}
            >
              Utworz zlecenie
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2.5}>
        {[
          {
            label: "Pracownicy",
            value: adminStats.totalEmployees,
            tone: "#2563eb",
            detail: "aktywni w systemie",
          },
          {
            label: "Aktywne zlecenia",
            value: adminStats.activeOrders,
            tone: "#f59e0b",
            detail: isAllOrdersView ? "w widoku globalnym" : "przypisane do wybranego",
          },
          {
            label: "Do weryfikacji",
            value: adminStats.needsReview,
            tone: "#10b981",
            detail: "z przesłanymi zdjęciami",
          },
        ].map((stat) => (
          <Paper
            key={stat.label}
            elevation={0}
            sx={{
              flex: 1,
              p: 2.5,
              borderRadius: 3,
              border: "1px solid #e5e7eb",
              background: "linear-gradient(180deg, #ffffff 0%, #f9fafb 100%)",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", textTransform: "uppercase", letterSpacing: 0.8 }}>
                  {stat.label}
                </Typography>
                <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 800, color: stat.tone }}>
                  {stat.value}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: stat.tone,
                  boxShadow: `0 0 0 8px ${stat.tone}1A`,
                }}
              />
            </Stack>
            <Typography variant="body2" sx={{ mt: 1.5, color: "text.secondary" }}>
              {stat.detail}
            </Typography>
          </Paper>
        ))}
      </Stack>

      {isAllOrdersView ? (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: "1px solid #e5e7eb", background: "#fff" }}>
          <Stack spacing={2.5}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", md: "center" }}
            >
              <Box>
                <Typography variant="h5" sx={{ mb: 0.5, fontWeight: 700 }}>
                  Wszystkie zlecenia pracownikow
                </Typography>
                <Typography color="text.secondary">
                  Przegladaj aktywne zlecenia w wybranym terminie.
                </Typography>
              </Box>
              <TextField
                type="date"
                label="Data realizacji"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ minWidth: { xs: "100%", md: 220 } }}
              />
            </Stack>

            {allOrdersError ? (
              <Typography color="error">{allOrdersError}</Typography>
            ) : null}

            {filteredAllOrders.length ? (
              <Stack spacing={3}>
                {[
                  {
                    title: "Zakonczone",
                    items: groupedOrders.closedOrders,
                    color: "#22c55e",
                  },
                  {
                    title: "Otwarte",
                    items: groupedOrders.openOrders,
                    color: "#f59e0b",
                  },
                ].map((group) => (
                  <Box key={group.title} sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                      <Box
                        sx={{
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          bgcolor: group.color,
                        }}
                      />
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {group.title}
                      </Typography>
                      <Chip
                        size="small"
                        label={group.items.length}
                        sx={{
                          backgroundColor: `${group.color}1A`,
                          color: group.color,
                          fontWeight: 700,
                        }}
                      />
                    </Stack>

                    {group.items.length ? (
                      <Stack spacing={2}>
                        {group.items.map((order) => {
                          const isClosed = isOrderClosed(order);

                          return (
                            <Paper
                              key={`${order.employeeName}-${order.id}`}
                              variant="outlined"
                              sx={{
                                p: 2.25,
                                borderRadius: 3,
                                cursor: "pointer",
                                borderColor: isClosed ? "#bbf7d0" : "#e5e7eb",
                                background: isClosed
                                  ? "linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)"
                                  : "linear-gradient(135deg, #fffaf1 0%, #ffffff 100%)",
                                boxShadow: isClosed
                                  ? "0 10px 24px rgba(34, 197, 94, 0.08)"
                                  : "0 10px 24px rgba(245, 158, 11, 0.08)",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                  transform: "translateY(-1px)",
                                  boxShadow: "0 14px 28px rgba(15, 23, 42, 0.08)",
                                },
                              }}
                              onClick={() => navigate(`/admin/orders/${order.id}`)}
                            >
                              <Stack spacing={1.3}>
                                <Stack
                                  direction={{ xs: "column", sm: "row" }}
                                  justifyContent="space-between"
                                  spacing={1}
                                  alignItems={{ xs: "flex-start", sm: "center" }}
                                >
                                  <Stack direction="row" spacing={1.2} alignItems="center">
                                    <Box
                                      sx={{
                                        width: 10,
                                        height: 10,
                                        borderRadius: "50%",
                                        bgcolor: isClosed ? "#22c55e" : "#f59e0b",
                                      }}
                                    />
                                    <Box>
                                      <Typography fontWeight={700} sx={{ fontSize: "1.05rem" }}>
                                        {order.title}
                                      </Typography>
                                      <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                                        Pracownik: {order.employeeName}
                                      </Typography>
                                    </Box>
                                  </Stack>

                                  <Chip
                                    size="small"
                                    label={statusLabelMap[order.status] ?? order.status ?? "Przypisane"}
                                    color={statusColorMap[order.status] ?? "default"}
                                    sx={{ fontWeight: 700 }}
                                  />
                                </Stack>

                                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                                  <Typography color="text.secondary">
                                    Numer rej.: <Box component="span" sx={{ color: "#111827", fontWeight: 700 }}>{order.registrationNumber || "Brak"}</Box>
                                  </Typography>
                                  <Typography color="text.secondary">
                                    Klient: <Box component="span" sx={{ color: "#111827", fontWeight: 700 }}>{order.client || "Brak klienta"}</Box>
                                  </Typography>
                                </Stack>

                                <Typography color="text.secondary">
                                  Termin: {order.dueDate || "Brak terminu"}
                                </Typography>

                                <Stack
                                  direction={{ xs: "column", sm: "row" }}
                                  justifyContent="space-between"
                                  alignItems={{ xs: "flex-start", sm: "center" }}
                                  spacing={1}
                                >
                                  <Typography color={order.hasUploads ? "success.main" : "text.secondary"} sx={{ fontWeight: 600 }}>
                                    {order.hasUploads
                                      ? "Pakiet zdjęć jest gotowy do pobrania"
                                      : "Brak gotowego pakietu ZIP"}
                                  </Typography>

                                  {order.hasUploads ? (
                                    <Button
                                      size="small"
                                      variant="contained"
                                      component="a"
                                      href={`${API_URL}/order-uploads/order/${order.id}/archive`}
                                      onClick={(event) => event.stopPropagation()}
                                      sx={{
                                        borderRadius: 2,
                                        bgcolor: "#4f46e5",
                                        "&:hover": { bgcolor: "#4338ca" },
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      Pobierz ZIP
                                    </Button>
                                  ) : null}
                                </Stack>
                              </Stack>
                            </Paper>
                          );
                        })}
                      </Stack>
                    ) : (
                      <Typography color="text.secondary">
                        Brak zlecen w tej sekcji.
                      </Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            ) : (
              <Typography color="text.secondary">
                {selectedDate ? "Brak zlecen dla wybranej daty." : "Brak zlecen do wyswietlenia."}
              </Typography>
            )}
          </Stack>
        </Paper>
      ) : (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: "1px solid #e5e7eb", background: "#fff" }}>
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="overline" sx={{ letterSpacing: 1.2, color: "#4f46e5", fontWeight: 700 }}>
                KONTEKST PRACOWNIKA
              </Typography>
              <Typography variant="h5" sx={{ mb: 0.5, fontWeight: 700 }}>
                Przypisane zlecenia
              </Typography>
              <Typography color="text.secondary">
                Wybierz pracownika, aby zobaczyc wszystkie zadania przypisane do tej osoby.
              </Typography>
            </Box>

            <FormControl fullWidth>
              <InputLabel id="employee-select-label">Pracownik</InputLabel>
              <Select
                labelId="employee-select-label"
                value={selectedEmployee}
                label="Pracownik"
                onChange={(event) => setSelectedEmployee(event.target.value)}
                sx={{
                  borderRadius: 2,
                  "& .MuiSelect-select": {
                    fontWeight: 700,
                  },
                }}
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
                    p: 2.75,
                    borderRadius: 3,
                    background: "linear-gradient(135deg, #eef2ff 0%, #f8fafc 100%)",
                    borderColor: "#c7d2fe",
                    boxShadow: "0 12px 24px rgba(79, 70, 229, 0.08)",
                  }}
                >
                  <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={2}>
                    <Box>
                      <Typography variant="overline" sx={{ color: "#4f46e5", fontWeight: 700, letterSpacing: 1.2 }}>
                        AKTUALNY KONTEXT
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: "#1f2937" }}>
                        {selectedEmployeeData.firstName} {selectedEmployeeData.lastName ?? ""}
                      </Typography>
                    </Box>
                    <Chip
                      label={`Zlecenia: ${assignedOrders.length}`}
                      sx={{
                        backgroundColor: "#e0e7ff",
                        color: "#3730a3",
                        fontWeight: 700,
                        px: 0.5,
                      }}
                    />
                  </Stack>

                  <Stack spacing={1.2} sx={{ mt: 2 }}>
                    <Typography sx={{ color: "#374151" }}>
                      <strong>E-mail:</strong> {selectedEmployeeData.email}
                    </Typography>
                    <Typography sx={{ color: "#374151" }}>
                      <strong>Stan pracownika:</strong> {assignedOrders.length ? "aktywny" : "bez aktywnych zlecen"}
                    </Typography>
                  </Stack>
                </Paper>

                <Paper
                  variant="outlined"
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    backgroundColor: "#fafbfc",
                    borderColor: "#e5e8ef",
                  }}
                >
                  <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", md: "center" }}
                    sx={{ mb: 2 }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 800, color: "#1f2937" }}>
                      Zlecenia pracownika: {selectedEmployeeData?.firstName ?? ""} {selectedEmployeeData?.lastName ?? ""}
                    </Typography>

                    <TextField
                      type="date"
                      label="Data realizacji"
                      value={selectedDate}
                      onChange={(event) => setSelectedDate(event.target.value)}
                      InputLabelProps={{ shrink: true }}
                      sx={{ minWidth: { xs: "100%", md: 220 } }}
                    />
                  </Stack>

                  {ordersError ? (
                    <Typography color="error" sx={{ mb: 2 }}>
                      {ordersError}
                    </Typography>
                  ) : null}

                  {filteredAssignedOrders.length ? (
                    <Stack direction={{ xs: "column", lg: "row" }} spacing={3}>
                      {[
                        {
                          title: "Zakonczone",
                          items: groupedAssignedOrders.closedOrders,
                          color: "#22c55e",
                        },
                        {
                          title: "Otwarte",
                          items: groupedAssignedOrders.openOrders,
                          color: "#f59e0b",
                        },
                      ].map((group) => (
                        <Box key={group.title} sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                            <Box
                              sx={{
                                width: 10,
                                height: 10,
                                borderRadius: "50%",
                                bgcolor: group.color,
                              }}
                            />
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {group.title}
                            </Typography>
                            <Chip
                              size="small"
                              label={group.items.length}
                              sx={{
                                backgroundColor: `${group.color}1A`,
                                color: group.color,
                                fontWeight: 700,
                              }}
                            />
                          </Stack>

                          {group.items.length ? (
                            <Stack spacing={2}>
                              {group.items.map((order) => {
                                const isClosed = isOrderClosed(order);

                                return (
                                  <Paper
                                    key={order.id}
                                    variant="outlined"
                                    sx={{
                                      p: 2,
                                      borderRadius: 3,
                                      cursor: "pointer",
                                      borderColor: isClosed ? "#bbf7d0" : "#e5e7eb",
                                      background: isClosed
                                        ? "linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)"
                                        : "linear-gradient(135deg, #fffaf1 0%, #ffffff 100%)",
                                      boxShadow: isClosed
                                        ? "0 10px 24px rgba(34, 197, 94, 0.08)"
                                        : "0 10px 24px rgba(245, 158, 11, 0.08)",
                                      transition: "all 0.2s ease",
                                      "&:hover": {
                                        transform: "translateY(-1px)",
                                        boxShadow: "0 14px 28px rgba(15, 23, 42, 0.08)",
                                      },
                                    }}
                                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                                  >
                                    <Stack spacing={1.2}>
                                      <Stack
                                        direction={{ xs: "column", md: "row" }}
                                        justifyContent="space-between"
                                        spacing={1}
                                        alignItems={{ xs: "flex-start", md: "center" }}
                                      >
                                        <Stack direction="row" spacing={1.2} alignItems="center">
                                          <Box
                                            sx={{
                                              width: 10,
                                              height: 10,
                                              borderRadius: "50%",
                                              bgcolor: isClosed ? "#22c55e" : "#f59e0b",
                                            }}
                                          />
                                          <Box>
                                            <Typography fontWeight={700} sx={{ fontSize: "1.05rem" }}>
                                              {order.title}
                                            </Typography>
                                            <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                                              Numer rej.: {order.registrationNumber || "Brak"}
                                            </Typography>
                                          </Box>
                                        </Stack>

                                        <Chip
                                          size="small"
                                          label={statusLabelMap[order.status] ?? order.status ?? "Przypisane"}
                                          color={statusColorMap[order.status] ?? "default"}
                                          sx={{ fontWeight: 700 }}
                                        />
                                      </Stack>

                                      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                                        <Typography color="text.secondary">Termin: {order.dueDate || "Brak terminu"}</Typography>
                                        <Typography color="text.secondary">Klient: {order.client || "Brak klienta"}</Typography>
                                      </Stack>

                                      <Typography color="text.secondary">
                                        Specyfikacja: {order.specification?.length || 0} pozycji
                                      </Typography>
                                      {order.hasUploads ? (
                                        <Stack
                                          direction={{ xs: "column", sm: "row" }}
                                          justifyContent="space-between"
                                          alignItems={{ xs: "flex-start", sm: "center" }}
                                          spacing={1}
                                        >
                                          <Typography sx={{ color: "#15803d", fontWeight: 700 }}>
                                            Pracownik przeslal zdjecia do tego zlecenia.
                                          </Typography>
                                          <Button
                                            size="small"
                                            variant="contained"
                                            component="a"
                                            href={`${API_URL}/order-uploads/order/${order.id}/archive`}
                                            onClick={(event) => event.stopPropagation()}
                                            sx={{
                                              borderRadius: 2,
                                              bgcolor: "#4f46e5",
                                              "&:hover": { bgcolor: "#4338ca" },
                                              whiteSpace: "nowrap",
                                            }}
                                          >
                                            Pobierz ZIP
                                          </Button>
                                        </Stack>
                                      ) : null}
                                    </Stack>
                                  </Paper>
                                );
                              })}
                            </Stack>
                          ) : (
                            <Typography color="text.secondary">
                              Brak zlecen w tej sekcji.
                            </Typography>
                          )}
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Typography color="text.secondary">
                      {selectedDate ? "Brak zlecen dla wybranej daty." : "Ten pracownik nie ma obecnie przypisanych zlecen."}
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
                  Gdy pojawia sie pracownicy w bazie, bedziesz mogl ich tutaj przegladac.
                </Typography>
              </Paper>
            )}
          </Stack>
        </Paper>
      )}

      <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: "1px solid #e5e7eb", background: "#fff" }}>
        <Typography variant="h5" sx={{ mb: 1, fontWeight: 700 }}>
          Gotowe szablony zlecen
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Z tej listy mozesz szybko uruchomic formularz i zalozyc nowe zlecenie.
        </Typography>
        <CommisionTable />
      </Paper>
    </Stack>
  );
}

export default AdminDashboard;
