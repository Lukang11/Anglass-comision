import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import EmployeeOrderDetails from "../Components/EmployeeOrders/EmployeeOrderDetails.jsx";
import EmployeeOrdersList from "../Components/EmployeeOrders/EmployeeOrdersList.jsx";
import { API_URL } from "../config/api";

function EmployeeDashboard({ authenticatedUser }) {
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [mobileStep, setMobileStep] = useState("list");
  const [ordersError, setOrdersError] = useState("");
  const [currentEmployee, setCurrentEmployee] = useState(null);
  const previousOrdersRef = useRef([]);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const playOrderUpdateSound = useCallback(() => {
    try {
      const AudioConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioConstructor) {
        return;
      }

      const audioContext = new AudioConstructor();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = 880;
      gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.14,
        audioContext.currentTime + 0.03,
      );
      gainNode.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + 0.35,
      );

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.35);
      oscillator.onended = () => {
        audioContext.close().catch(() => undefined);
      };
    } catch (_error) {
      console.warn("Nie udalo sie odtworzyc dzwieku powiadomienia o zleceniu.");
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

  const fetchOrders = useCallback(
    (employeeId) => {
      if (!employeeId) {
        previousOrdersRef.current = [];
        setOrders([]);
        setSelectedOrderId(null);
        setOrdersError("");
        return;
      }

      fetch(`${API_URL}/orders/employee/${employeeId}`)
        .then(async (response) => {
          const data = await response.json().catch(() => null);

          if (!response.ok) {
            throw new Error(data?.message || "Nie udalo sie pobrac zlecen.");
          }

          return data;
        })
        .then((data) => {
          const nextOrders = Array.isArray(data) ? data : [];

          if (previousOrdersRef.current.length === 0) {
            previousOrdersRef.current = nextOrders;
            setOrders(nextOrders);
            setOrdersError("");
            setSelectedOrderId((current) => {
              const existingOrderStillVisible = nextOrders.some(
                (order) => order.id === current,
              );
              if (existingOrderStillVisible) {
                return current;
              }

              return nextOrders[0]?.id || null;
            });
            return;
          }

          const hasChanges = hasOrdersChanged(
            previousOrdersRef.current,
            nextOrders,
          );

          if (hasChanges) {
            playOrderUpdateSound();
          }

          previousOrdersRef.current = nextOrders;
          setOrders(nextOrders);
          setOrdersError("");
          setSelectedOrderId((current) => {
            const existingOrderStillVisible = nextOrders.some(
              (order) => order.id === current,
            );
            if (existingOrderStillVisible) {
              return current;
            }

            return nextOrders[0]?.id || null;
          });
        })
        .catch((error) => {
          console.error("Blad podczas pobierania zlecen pracownika:", error);
          setOrders([]);
          setSelectedOrderId(null);
          setOrdersError(error.message);
        });
    },
    [hasOrdersChanged, playOrderUpdateSound],
  );

  useEffect(() => {
    if (!authenticatedUser?.id) {
      previousOrdersRef.current = [];
      setOrders([]);
      setSelectedOrderId(null);
      setCurrentEmployee(null);
      return;
    }

    fetchOrders(authenticatedUser.id);

    const intervalId = window.setInterval(() => {
      fetchOrders(authenticatedUser.id);
    }, 8000);

    return () => window.clearInterval(intervalId);
  }, [authenticatedUser?.id, fetchOrders]);

  useEffect(() => {
    if (!authenticatedUser?.id) {
      setCurrentEmployee(null);
      return;
    }

    fetch(`${API_URL}/users/${authenticatedUser.id}`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message || "Nie udalo sie pobrac danych pracownika.",
          );
        }

        return data;
      })
      .then((data) => {
        setCurrentEmployee(data);
      })
      .catch((error) => {
        console.error("Blad podczas pobierania danych pracownika:", error);
        setCurrentEmployee(authenticatedUser);
      });
  }, [authenticatedUser]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedOrderId) ?? null,
    [orders, selectedOrderId],
  );

  const handleSelectOrder = (orderId) => {
    setSelectedOrderId(orderId);

    if (isMobile) {
      setMobileStep("details");
    }
  };

  const handleOrderSubmitted = () => {
    fetchOrders(authenticatedUser?.id);
    setMobileStep("list");
  };

  return (
    <Stack spacing={2.5} sx={{ p: { xs: 1.5, md: 4 }, pb: { xs: 4, md: 4 } }}>
      <Paper
        elevation={3}
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: { xs: 3, md: 4 },
        }}
      >
        <Typography variant="overline" color="error">
          Widok pracownika
        </Typography>
        <Typography variant={isMobile ? "h5" : "h4"} sx={{ mb: 1 }}>
          Panel pracownika
        </Typography>
        <Typography sx={{ mb: 1, fontWeight: 700 }}>
          Czesc,{" "}
          {currentEmployee?.firstName ||
            authenticatedUser?.firstName ||
            "pracowniku"}
        </Typography>
        <Typography color="text.secondary">
          Tutaj widzisz tylko zlecenia przypisane do Twojego konta. Po otwarciu
          zlecenia dostajesz specyfikacje od administratora i dodajesz wymagane
          zdjecia.
        </Typography>
        {ordersError ? (
          <Typography color="error" sx={{ mt: 1 }}>
            {ordersError}
          </Typography>
        ) : null}
      </Paper>

      {isMobile ? (
        <Paper
          elevation={2}
          sx={{
            p: 1,
            borderRadius: 3,
            position: "sticky",
            top: 8,
            zIndex: 2,
          }}
        >
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              variant={mobileStep === "list" ? "contained" : "outlined"}
              color="error"
              onClick={() => setMobileStep("list")}
            >
              Zlecenia
            </Button>
            <Button
              fullWidth
              variant={mobileStep === "details" ? "contained" : "outlined"}
              color="error"
              onClick={() => setMobileStep("details")}
              disabled={!selectedOrder}
            >
              Szczegoly
            </Button>
          </Stack>
        </Paper>
      ) : null}

      {isMobile ? (
        mobileStep === "list" ? (
          <Stack spacing={2}>
            <Typography variant="h6">Lista zlecen</Typography>
            <EmployeeOrdersList
              orders={orders}
              selectedOrderId={selectedOrderId}
              onSelectOrder={handleSelectOrder}
            />
          </Stack>
        ) : selectedOrder ? (
          <Stack spacing={2}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography variant="h6">Szczegoly zlecenia</Typography>
              <Button color="error" onClick={() => setMobileStep("list")}>
                Powrot do listy
              </Button>
            </Stack>
            <EmployeeOrderDetails
              order={selectedOrder}
              authenticatedUser={authenticatedUser}
              onOrderSubmitted={handleOrderSubmitted}
            />
          </Stack>
        ) : (
          <Paper elevation={2} sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="h6">Wybierz zlecenie</Typography>
            <Typography color="text.secondary">
              Najpierw wybierz zlecenie z listy, potem dodaj wymagane zdjecia.
            </Typography>
          </Paper>
        )
      ) : (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Stack spacing={2}>
              <Typography variant="h6">Lista zlecen</Typography>
              <EmployeeOrdersList
                orders={orders}
                selectedOrderId={selectedOrderId}
                onSelectOrder={handleSelectOrder}
              />
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            {selectedOrder ? (
              <EmployeeOrderDetails
                order={selectedOrder}
                authenticatedUser={authenticatedUser}
                onOrderSubmitted={handleOrderSubmitted}
              />
            ) : (
              <Paper elevation={2} sx={{ p: 3, borderRadius: 4 }}>
                <Typography variant="h6">Wybierz zlecenie</Typography>
                <Typography color="text.secondary">
                  Po lewej stronie znajdziesz przypisane i dostepne zlecenia.
                </Typography>
              </Paper>
            )}
          </Grid>
        </Grid>
      )}
    </Stack>
  );
}

export default EmployeeDashboard;
