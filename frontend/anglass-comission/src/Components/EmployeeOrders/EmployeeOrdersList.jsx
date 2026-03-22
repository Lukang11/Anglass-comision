import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

const priorityColorMap = {
  high: "error",
  medium: "warning",
  low: "success",
};

const priorityLabelMap = {
  high: "Wysoki",
  medium: "Sredni",
  low: "Niski",
};

const statusLabelMap = {
  assigned: "Przypisane do mnie",
  available: "Dostepne",
  delivered: "Dostarczone",
  completed: "Zakonczone",
};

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

        return (
          <Paper
            key={order.id}
            elevation={isActive ? 6 : 2}
            sx={{
              p: { xs: 2, md: 2.5 },
              borderRadius: { xs: 3, md: 4 },
              border: isActive ? "2px solid #d32f2f" : "1px solid #ebeef3",
            }}
          >
            <Stack spacing={1.5}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                spacing={1}
              >
                <Box>
                  <Typography variant="overline" color="error">
                    {order.id}
                  </Typography>
                  <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
                    {order.title}
                  </Typography>
                  <Typography color="text.secondary">{order.client}</Typography>
                </Box>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  <Chip
                    size="small"
                    label={statusLabelMap[order.status] ?? order.status}
                    color={
                      order.status === "assigned"
                        ? "error"
                        : order.status === "delivered"
                          ? "success"
                          : "default"
                    }
                  />
                  <Chip
                    size="small"
                    label={priorityLabelMap[order.priority] ?? order.priority ?? "Standard"}
                    color={priorityColorMap[order.priority] ?? "default"}
                    variant="outlined"
                  />
                </Stack>
              </Stack>

              <Stack spacing={0.75}>
                <Typography variant="body2">Termin: {order.dueDate}</Typography>
                <Typography variant="body2">
                  Lokalizacja: {order.location}
                </Typography>
                <Typography variant="body2">{order.notes}</Typography>
              </Stack>

              <Button
                fullWidth
                size="large"
                variant={isActive ? "contained" : "outlined"}
                color="error"
                onClick={() => onSelectOrder(order.id)}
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
