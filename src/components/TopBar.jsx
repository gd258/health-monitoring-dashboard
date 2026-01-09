import { AppBar, Toolbar, Typography } from "@mui/material";
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart";

export default function TopBar() {
  return (
    <AppBar position="static">
      <Toolbar>
        <MonitorHeartIcon sx={{ mr: 2 }} />
        <Typography variant="h6">
          Health Monitoring Dashboard
        </Typography>
      </Toolbar>
    </AppBar>
  );
}
