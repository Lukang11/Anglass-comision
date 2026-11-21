import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

function EmployeeOrdersList({ orders, selectedOrderId, onSelectOrder }) {
  if (!orders.length) {
    return (
      <Paper elevation={2} sx={{ p: 3, borderRadius: 4 }}>
        <Typography variant="h6">Brak zlecen</Typography>
        <Typography color="text.secondary">
          Nie ma teraz zadnych przypisanych ani dostepnych zlecen.
        </Typography>
      </Paper>
    );
  }

  return (
    <Stack spacing={2}>
      {orders.map((order) => {
        const isActive = order.id === selectedOrderId;
        const isDelivered = order.status === "delivered";
        const isCompleted = order.status === "completed";
        const isFinished = isDelivered || isCompleted;

        return (
          <Paper
            key={order.id}
            elevation={isActive ? 4 : 1}
            sx={{
              p: { xs: 2, md: 2.2 },
              borderRadius: 3,
              border: isFinished
                ? "1px solid #2e7d32"
                : isActive
                  ? "1px solid #d32f2f"
                  : "1px solid #e5e7eb",
              background: isFinished
                ? "linear-gradient(135deg, #f1f9f3 0%, #e8f5e9 100%)"
                : isActive
                  ? "#fff7f7"
                  : "#ffffff",
              cursor: "pointer",
              transition: "all 0.2s ease",
              boxShadow: isActive
                ? "0 8px 20px rgba(211, 47, 47, 0.08)"
                : isFinished
                  ? "0 8px 20px rgba(46, 125, 50, 0.08)"
                  : "0 2px 10px rgba(15, 23, 42, 0.04)",
              "&:hover": {
                boxShadow: isFinished
                  ? "0 10px 24px rgba(46, 125, 50, 0.12)"
                  : "0 8px 20px rgba(15, 23, 42, 0.08)",
              },
            }}
            onClick={() => onSelectOrder(order.id)}
          >
            <Stack spacing={1.5}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                spacing={1}
                alignItems={{ xs: "flex-start", sm: "center" }}
              >
                <Box>
                  <Typography
                    variant="overline"
                    sx={{
                      color: isFinished ? "#2e7d32" : "#d32f2f",
                      letterSpacing: 0.8,
                    }}
                  >
                    {order.id}
                  </Typography>
                  <Typography variant="h6" sx={{ lineHeight: 1.25, mb: 0.5 }}>
                    {order.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ fontSize: 14 }}>
                    {order.client}
                  </Typography>
                </Box>

                {isFinished ? (
                  <Chip
                    size="small"
                    label={isDelivered ? "Dostarczone" : "Zakonczone"}
                    sx={{
                      backgroundColor: "#e8f5e9",
                      color: "#1b5e20",
                      fontWeight: 700,
                      borderRadius: 999,
                    }}
                  />
                ) : null}
              </Stack>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={1}
              >
                <Typography variant="body2" color="text.secondary">
                  Termin:{" "}
                  <Box
                    component="span"
                    sx={{ color: "#111827", fontWeight: 600 }}
                  >
                    {order.dueDate}
                  </Box>
                </Typography>

                {isActive ? (
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#d32f2f",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                    }}
                  >
                    Wybrane
                  </Typography>
                ) : null}
              </Stack>

              <Button
                fullWidth
                size="large"
                variant={isActive ? "contained" : "outlined"}
                color="error"
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                }}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectOrder(order.id);
                }}
              >
                {isActive ? "Wybrane zlecenie" : "Otworz szczegoly"}
              </Button>
            </Stack>
          </Paper>
        );
      })}
    </Stack>
  );
}

export default EmployeeOrdersList;
