import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useNavigate } from "react-router-dom";
import anglassLogo from "../../assets/anglass-logo.png";

function Navbar({ isAuthenticated, onLogout, userRole }) {
  const navigate = useNavigate();
  const [anchorElUser, setAnchorElUser] = React.useState(null);

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogoClick = () => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }

    navigate(userRole === "admin" ? "/admin" : "/employee");
  };

  const handleLogoutClick = () => {
    handleCloseUserMenu();
    onLogout();
    navigate("/auth");
  };

  return (
    <AppBar position="static" color="error">
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <Box
            component="button"
            onClick={handleLogoClick}
            sx={{
              mr: 2,
              display: "flex",
              alignItems: "center",
              background: "transparent",
              border: 0,
              cursor: "pointer",
              p: 0,
              flexGrow: { xs: 1, md: 0 },
            }}
          >
            <Box
              component="img"
              src={anglassLogo}
              alt="Anglass"
              sx={{
                height: { xs: 44, md: 54 },
                width: "auto",
                display: "block",
                objectFit: "contain",
                filter: "brightness(0) invert(1)",
              }}
            />
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {userRole === "admin" ? (
            <Button
              variant="contained"
              color="inherit"
              sx={{
                mr: 2,
                bgcolor: "rgba(255,255,255,0.12)",
                color: "#fff",
                fontWeight: 700,
                borderRadius: 999,
                textTransform: "none",
                "&:hover": {
                  bgcolor: "rgba(255,255,255,0.2)",
                },
              }}
              onClick={() => navigate("/admin?view=all")}
            >
              Wszystkie zlecenia
            </Button>
          ) : null}

          <Box sx={{ flexGrow: 0 }}>
            <Tooltip title="Konto">
              <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                <Avatar alt="Profil uzytkownika" />
              </IconButton>
            </Tooltip>
            <Menu
              sx={{ mt: "45px" }}
              id="menu-user"
              anchorEl={anchorElUser}
              anchorOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              keepMounted
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
            >
              {isAuthenticated ? (
                <MenuItem onClick={handleLogoutClick}>
                  <Typography sx={{ textAlign: "center" }}>Wyloguj</Typography>
                </MenuItem>
              ) : (
                <MenuItem
                  onClick={() => {
                    handleCloseUserMenu();
                    navigate("/auth");
                  }}
                >
                  <Typography sx={{ textAlign: "center" }}>Zaloguj</Typography>
                </MenuItem>
              )}
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Navbar;
