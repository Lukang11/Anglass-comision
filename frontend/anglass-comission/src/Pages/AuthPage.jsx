import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config/api";

const initialLoginForm = {
  email: "",
  password: "",
};

const initialRegisterForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function AuthPage({ isAuthenticated, onAuthSuccess }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [loginForm, setLoginForm] = useState(initialLoginForm);
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const navigateByRole = (user) => {
    navigate(user?.role === "admin" ? "/admin" : "/employee", {
      replace: true,
    });
  };

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginForm((current) => ({ ...current, [name]: value }));
  };

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegisterForm((current) => ({ ...current, [name]: value }));
  };

  const sendRequest = async (path, payload) => {
    let response;

    try {
      response = await fetch(`${API_URL}${path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    } catch {
      throw new Error(
        "Nie mozna polaczyc sie z backendem. Upewnij sie, ze serwer API dziala na porcie 8000."
      );
    }

    let data = null;

    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      throw new Error(data?.message || "Wystapil blad podczas komunikacji z serwerem.");
    }

    return data;
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    clearMessages();
    setIsSubmitting(true);

    try {
      const response = await sendRequest("/auth/login", loginForm);
      onAuthSuccess(response.user);
      setSuccess("Logowanie wyslane poprawnie.");
      setLoginForm(initialLoginForm);
      navigateByRole(response.user);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    clearMessages();

    if (registerForm.password !== registerForm.confirmPassword) {
      setError("Hasla musza byc takie same.");
      return;
    }

    setIsSubmitting(true);

    try {
      await sendRequest("/auth/register", {
        firstName: registerForm.firstName,
        lastName: registerForm.lastName,
        email: registerForm.email,
        password: registerForm.password,
      });
      const loginResponse = await sendRequest("/auth/login", {
        email: registerForm.email,
        password: registerForm.password,
      });
      onAuthSuccess(loginResponse.user);
      setSuccess("Konto utworzone i zalogowano poprawnie.");
      setRegisterForm(initialRegisterForm);
      navigateByRole(loginResponse.user);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box className="auth-page">
      <Paper className="auth-card" elevation={8}>
        <Stack spacing={2}>
          <Box>
            <Typography variant="overline" className="auth-eyebrow">
              Anglass Panel
            </Typography>
            <Typography variant="h4" className="auth-title">
              Zaloguj sie lub zaloz konto
            </Typography>
            <Typography variant="body1" className="auth-subtitle">
              Uzyj formularza, aby przejsc do panelu i zarzadzac zleceniami.
            </Typography>
          </Box>

          <Tabs
            value={tab}
            onChange={(_, nextValue) => {
              setTab(nextValue);
              clearMessages();
            }}
            variant="fullWidth"
          >
            <Tab label="Logowanie" />
            <Tab label="Rejestracja" />
          </Tabs>

          {error ? <Alert severity="error">{error}</Alert> : null}
          {success ? <Alert severity="success">{success}</Alert> : null}

          {tab === 0 ? (
            <Box component="form" onSubmit={handleLoginSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="Adres e-mail"
                  name="email"
                  type="email"
                  value={loginForm.email}
                  onChange={handleLoginChange}
                  required
                  fullWidth
                />
                <TextField
                  label="Haslo"
                  name="password"
                  type="password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  required
                  fullWidth
                />
                <Button
                  type="submit"
                  variant="contained"
                  color="error"
                  size="large"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Trwa logowanie..." : "Zaloguj sie"}
                </Button>
              </Stack>
            </Box>
          ) : (
            <Box component="form" onSubmit={handleRegisterSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="Imie"
                  name="firstName"
                  value={registerForm.firstName}
                  onChange={handleRegisterChange}
                  required
                  fullWidth
                />
                <TextField
                  label="Nazwisko"
                  name="lastName"
                  value={registerForm.lastName}
                  onChange={handleRegisterChange}
                  fullWidth
                />
                <TextField
                  label="Adres e-mail"
                  name="email"
                  type="email"
                  value={registerForm.email}
                  onChange={handleRegisterChange}
                  required
                  fullWidth
                />
                <TextField
                  label="Haslo"
                  name="password"
                  type="password"
                  value={registerForm.password}
                  onChange={handleRegisterChange}
                  required
                  fullWidth
                />
                <TextField
                  label="Powtorz haslo"
                  name="confirmPassword"
                  type="password"
                  value={registerForm.confirmPassword}
                  onChange={handleRegisterChange}
                  required
                  fullWidth
                />
                <Button
                  type="submit"
                  variant="contained"
                  color="error"
                  size="large"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Trwa rejestracja..." : "Utworz konto"}
                </Button>
              </Stack>
            </Box>
          )}
        </Stack>
      </Paper>
    </Box>
  );
}

export default AuthPage;
