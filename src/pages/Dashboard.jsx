import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Typography,
  Paper,
  alpha,
  useTheme,
} from "@mui/material";
import { keyframes } from "@mui/system";
import TopBar from "../components/TopBar";
import StatCard from "../components/StatCard";
import HealthChart from "../components/HealthChart";
import { loadGoogleSheet } from "../utils/loadGoogleSheet";
import {
  getHeartRateStatus,
  getTemperatureStatus,
  getSpo2Status,
} from "../utils/healthAlerts";

// Animations
const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(255, 23, 68, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(255, 23, 68, 0); }
  100% { box-shadow: 0 0 0 0 rgba(255, 23, 68, 0); }
`;

const shimmer = keyframes`
  0% { opacity: 0.6; }
  50% { opacity: 1; }
  100% { opacity: 0.6; }
`;

const slideUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform:  translateY(0); }
`;

export default function Dashboard() {
  const [healthData, setHealthData] = useState([]);
  const [isLive, setIsLive] = useState(true);
  const theme = useTheme();

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const data = await loadGoogleSheet();
        if (! isMounted) return;

        setHealthData((prev) => {
          if (! data || data.length === 0) return prev;
          if (prev.length === 0) return data;

          const prevLast = prev[prev.length - 1]?.timestamp;
          const newLast = data[data.length - 1]?.timestamp;
          return newLast !== prevLast ? data : prev;
        });
      } catch (err) {
        console.error("Sheet fetch failed", err);
        setIsLive(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const latest = healthData. length > 0 ? healthData[healthData.length - 1] : null;
  const hrStatus = getHeartRateStatus(latest?. heartRate);
  const tempStatus = getTemperatureStatus(latest?.temperature);
  const spo2Status = getSpo2Status(latest?.spo2);

  return (
    <>
      <TopBar />

      {/* FULL WIDTH CONTAINER - KEY FIX */}
      <Box
        sx={{
          width: "100vw",
          marginLeft: "calc(-50vw + 50%)",
          p: { xs: 2, sm: 3, md: 4 },
          background: `linear-gradient(135deg, ${alpha("#1a237e", 0.03)} 0%, ${alpha(
            "#0d47a1",
            0.03
          )} 100%)`,
          minHeight: "100vh",
        }}
      >
        {/* LIVE STATUS */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 4,
            gap: 2,
            animation: `${slideUp} 0.6s ease-out`,
            maxWidth: "1400px",
            mx: "auto",
            px: { xs: 1, sm: 2, md:  3 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                backgroundColor: isLive ? "#00e676" : "#ff9100",
                animation: isLive ? `${pulse} 2s infinite` : "none",
              }}
            />
            <Box>
              <Typography
                sx={{
                  fontSize: { xs: "0.875rem", md: "1rem" },
                  fontWeight:  700,
                  background: "linear-gradient(135deg, #1e88e5 0%, #00e676 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {isLive ? "● LIVE MONITORING" : "● OFFLINE MODE"}
              </Typography>
            </Box>
          </Box>

          <Paper
            elevation={0}
            sx={{
              px: 2,
              py:  1,
              borderRadius: "20px",
              background: alpha("#00e676", 0.1),
              border: `1px solid ${alpha("#00e676", 0.3)}`,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: "#00e676",
                animation: `${shimmer} 1.5s infinite`,
              }}
            />
            <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: "#00e676" }}>
              {healthData.length} Records
            </Typography>
          </Paper>
        </Box>

        {/* MAIN CONTENT - CENTERED WITH MAX WIDTH */}
        <Box
          sx={{
            maxWidth: "1400px",
            mx: "auto",
            px: { xs:  1, sm: 2, md: 3 },
          }}
        >
          {/* STAT CARDS - 3 COLUMNS */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={4}>
              <Box sx={{ animation: `${slideUp} 0.6s ease-out 0. 1s both` }}>
                <StatCard
                  title="Heart Rate"
                  value={latest?. heartRate}
                  unit="BPM"
                  status={hrStatus}
                  color="#ff1744"
                  icon="❤️"
                />
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box sx={{ animation: `${slideUp} 0.6s ease-out 0.2s both` }}>
                <StatCard
                  title="Temperature"
                  value={latest?. temperature}
                  unit="°C"
                  status={tempStatus}
                  color="#ff9100"
                  icon="🌡️"
                />
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box sx={{ animation: `${slideUp} 0.6s ease-out 0.3s both` }}>
                <StatCard
                  title="Blood Oxygen (SpO₂)"
                  value={latest?.spo2}
                  unit="%"
                  status={spo2Status}
                  color="#00e676"
                  icon="💨"
                />
              </Box>
            </Grid>
          </Grid>

          {/* SECTION TITLE */}
          <Typography
            sx={{
              fontSize: "0.875rem",
              fontWeight: 700,
              color: "text.secondary",
              textTransform: "uppercase",
              letterSpacing: "1px",
              mb: 3,
            }}
          >
            Health Trends
          </Typography>

          {/* CHARTS - 3 COLUMNS */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Box sx={{ animation: `${slideUp} 0.6s ease-out 0.4s both` }}>
                <HealthChart
                  title="Heart Rate Trend"
                  data={healthData}
                  dataKey="heartRate"
                  color="#ff1744"
                  unit="BPM"
                  height={300}
                />
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box sx={{ animation: `${slideUp} 0.6s ease-out 0.5s both` }}>
                <HealthChart
                  title="Temperature Trend"
                  data={healthData}
                  dataKey="temperature"
                  color="#ff9100"
                  unit="°C"
                  height={300}
                />
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box sx={{ animation: `${slideUp} 0.6s ease-out 0.6s both` }}>
                <HealthChart
                  title="SpO₂ Trend"
                  data={healthData}
                  dataKey="spo2"
                  color="#00e676"
                  unit="%"
                  height={300}
                />
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </>
  );
}