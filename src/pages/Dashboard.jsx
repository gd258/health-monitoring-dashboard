import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Typography,
  Paper,
  alpha,
  useTheme,
} from "@mui/material";
import { normalizeTimestamp } from "../utils/normalizeTimestamp";
import { keyframes } from "@mui/system";
import TopBar from "../components/TopBar";
import StatCard from "../components/StatCard";
import HealthChart from "../components/HealthChart";
import { loadGoogleSheet } from "../utils/loadGoogleSheet";
import {
  getHeartRateStatus,
  getTemperatureStatus,
  getSpo2Status,
  getHumidityStatus,
  getBloodPressureStatus,
} from "../utils/healthAlerts";
import BloodPressureChart from "../components/BloodPressureChart";
import { useRef } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import OverallHealthChart from "../components/OverallHealthChart";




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
  from { opacity: 0; transform:  translateY(20px); }
  to { opacity: 1; transform:   translateY(0); }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
`;

// ✅ ADD THIS FUNCTION HERE (TOP LEVEL, OUTSIDE COMPONENT)
async function fetchBloodSugarAI(latest) {
  const res = await fetch("http://localhost:4000/blood-sugar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      heartRate: latest.heartRate,
      temperature: latest.temperature,
      spo2: latest.spo2,
      systolic: latest.systolic,
      diastolic: latest.diastolic,
      humidity: latest.humidity,
    }),
  });

  return res.json();
}

function getBloodSugarRisk(value) {
  if (value == null) return null;
  if (value >= 130) return "CRITICAL";
  if (value >= 101) return "PRE-DIABETIC";
  return "NORMAL";
}


export default function Dashboard() {
  const [healthData, setHealthData] = useState([]);
  const [isLive, setIsLive] = useState(true);
  const [isCalculatingSugar, setIsCalculatingSugar] = useState(false);
const [lastSugarTime, setLastSugarTime] = useState(null);
  const theme = useTheme();
  const isFirstLoad = useRef(true);
  const [bloodSugarAI, setBloodSugarAI] = useState(null);

// ✅ Stores last valid blood sugar to prevent UI flicker
const previousBloodSugarRef = useRef(null);

const fetchData = async () => {
  try {
    const data = await loadGoogleSheet();
    if (!data || data.length === 0) return;
    setHealthData(data);
  } catch (e) {
    console.error(e);
  }
};
useEffect(() => {
  let active = true;

  fetchData(); // initial load

  const interval = setInterval(() => {
    if (active) fetchData();
  }, 5000);

  return () => {
    active = false;
    clearInterval(interval);
  };
}, []);

  const latest = healthData.  length > 0 ? healthData[healthData.length - 1] : null;
   // ✅ Signature that changes when ANY vital changes

  const bloodSugarRisk = getBloodSugarRisk(bloodSugarAI?.estimated);
  const hrStatus = getHeartRateStatus(latest?. heartRate);
  const tempStatus = getTemperatureStatus(latest?. temperature);
  const spo2Status = getSpo2Status(latest?.spo2);
  const humidityStatus = getHumidityStatus(latest?.humidity);
  const bpStatus = getBloodPressureStatus(latest?.systolic, latest?.diastolic);
  const MAX_POINTS = 60;
const stableData = healthData.slice(-MAX_POINTS);
const displaySugar =
  typeof bloodSugarAI?.estimated === "number"
    ? bloodSugarAI.estimated
    : previousBloodSugarRef.current ?? null;

const handleCalculateBloodSugar = async () => {
  if (!latest || isCalculatingSugar) return;

  try {
    setIsCalculatingSugar(true);

    const res = await fetchBloodSugarAI(latest);

    if (res?.estimated) {
      previousBloodSugarRef.current = res.estimated;
      setBloodSugarAI(res);
      setLastSugarTime(new Date());
    }
  } catch (err) {
    console.error(err);
  } finally {
    setIsCalculatingSugar(false);
  }
};

  // Stat card data array (excluding Blood Sugar and Blood Pressure)
  const statCards = [
    {
      title: "Heart Rate",
      value: latest?.heartRate,
      unit: "BPM",
      status: hrStatus,
      color:    "#ff1744",
      bgColor: "rgba(255, 23, 68, 0.08)",
      icon: "❤️",
      delay: "0.1s",
    },
    {
      title: "Temperature",
      value: latest?.temperature,
      unit: "°C",
      status: tempStatus,
      color:  "#ff9100",
      bgColor:  "rgba(255, 145, 0, 0.08)",
      icon: "🌡️",
      delay: "0.2s",
    },
    {
      title: "Blood Oxygen (SpO₂)",
      value: latest?. spo2,
      unit:    "%",
      status: spo2Status,
      color:   "#26d07c",
      bgColor: "rgba(38, 208, 124, 0.08)",
      icon: "💨",
      delay: "0.3s",
    },
    {
      title: "Humidity",
      value: latest?.humidity,
      unit: "%",
      status: humidityStatus,
      color: "#42a5f5",
      bgColor: "rgba(66, 165, 245, 0.08)",
      icon: "💧",
      delay: "0.4s",
    },
    {
      title: "Blood Pressure",
      value: `${latest?.systolic}/${latest?.diastolic}`,
      unit: "mmHg",
      status: bpStatus,
      color: "#ab47bc",
      bgColor:    "rgba(171, 71, 188, 0.08)",
      icon: "🩺",
      delay: "0.5s",
    },
  ];

  const overallHealthData = latest
  ? [
      { name: "Heart Rate", value: latest.heartRate, color: "#ff1744" },
      { name: "Temperature", value: latest.temperature, color: "#ff9100" },
      { name: "SpO₂", value: latest.spo2, color: "#26d07c" },
      { name: "Systolic BP", value: latest.systolic, color: "#ab47bc" },
      { name: "Diastolic BP", value: latest.diastolic, color: "#8e24aa" },
      {
        name: "Blood Sugar",
        value: displaySugar,
        color: "#ff7043",
      },
    ]
  : [];


  // Chart data array
  const chartData = [
    {
      title: "Heart Rate Trend",
      dataKey: "heartRate",
      color: "#ff1744",
      unit: "BPM",
      bgColor: "rgba(255, 23, 68, 0.06)",
      delay: "0.5s",
    },
    {
      title: "Temperature Trend",
      dataKey: "temperature",
      color: "#ff9100",
      unit: "°C",
      bgColor:  "rgba(255, 145, 0, 0.06)",
      delay: "0.6s",
    },
    {
      title: "SpO₂ Trend",
      dataKey: "spo2",
      color: "#26d07c",
      unit:  "%",
      bgColor: "rgba(38, 208, 124, 0.06)",
      delay: "0.7s",
    },
    {
      title:    "Humidity Trend",
      dataKey: "humidity",
      color: "#42a5f5",
      unit: "%",
      bgColor: "rgba(66, 165, 245, 0.06)",
      delay: "0.8s",
    },
    {
      title:    "Blood Pressure Trend",
      dataKey: "systolic",
      color: "#ab47bc",
      unit: "mmHg",
      bgColor:   "rgba(171, 71, 188, 0.06)",
      delay: "0.9s",
    },
  ];

  
  return (
    <>
      <TopBar />

      {/* FULL WIDTH BACKGROUND */}
      <Box
        sx={{
          width: "100vw",
          marginLeft: "calc(-50vw + 50%)",
          background: "linear-gradient(135deg, #f8fbff 0%, #f0f5fb 50%, #eef5fc 100%)",
          minHeight: "100vh",
          overflowX: "hidden",
          position: "relative",
          "&::before": {
            content:    '""',
            position: "absolute",
            top:  0,
            left: 0,
            right: 0,
            height: "400px",
            background: "radial-gradient(circle at 20% 50%, rgba(66, 165, 245, 0.05) 0%, transparent 50%)",
            pointerEvents: "none",
          },
        }}
      >
        {/* LIVE STATUS HEADER */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 6,
            gap: 2,
            animation: `${slideUp} 0.6s ease-out`,
            px: { xs: 2, sm: 3, md: 4 },
            pt: { xs: 3, sm: 4, md:    5 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box
              sx={{
                width:  14,
                height: 14,
                borderRadius: "50%",
                backgroundColor: isLive ? "#26d07c" : "#f44d30",
                animation: isLive ? `${pulse} 2s infinite` : "none",
                boxShadow: isLive ?    "0 0 12px rgba(38, 208, 124, 0.6)" : "none",
              }}
            />
            <Box>
              <Typography
                sx={{
                  fontSize: { xs: "1rem", md: "1.2rem" },
                  fontWeight: 700,
                  color: "#1e3a5f",
                  letterSpacing: "0.5px",
                }}
              >
                {isLive ? " LIVE MONITORING" : " OFFLINE MODE"}
              </Typography>
              <Typography
                sx={{
                  fontSize: "0.8rem",
                  color: "#7a8fa0",
                  mt: 0.3,
                }}
              >
                Real-time health tracking
              </Typography>
            </Box>
          </Box>

          <Paper
            elevation={0}
            sx={{
              px: 3,
              py: 1.5,
              borderRadius: "30px",
              background: "linear-gradient(135deg, rgba(38, 208, 124, 0.12) 0%, rgba(76, 175, 130, 0.06) 100%)",
              border: `2px solid ${alpha("#26d07c", 0.3)}`,
              display: "flex",
              alignItems: "center",
              gap:    1.2,
              backdropFilter: "blur(15px)",
              boxShadow: "0 4px 20px rgba(38, 208, 124, 0.1)",
              animation: `${float} 3s ease-in-out infinite`,
            }}
          >
            <Box
              sx={{
                width:  10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: "#26d07c",
                animation: `${shimmer} 1.5s infinite`,
              }}
            />
            <Typography sx={{ fontSize: "0.85rem", fontWeight: 700, color: "#26d07c" }}>
              {healthData.length} Records Live
            </Typography>
          </Paper>
        </Box>

        {/* STAT CARDS GRID */}
        <Box sx={{ px: { xs: 2, sm: 3, md: 4 }, mb: 8 }}>
          <Grid container spacing={3}>
            {statCards.map((card, index) => (
              <Grid size={{ xs: 12, sm:   6, lg: 4 }} key={index}>
                <Box
                  sx={{
                    animation: `${slideUp} 0.6s ease-out ${card.delay} both`,
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    height:   "100%",
                    "&:hover": {
                      transform: "translateY(-12px)",
                    },
                  }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: "20px",
                      background:   `linear-gradient(135deg, ${card.bgColor} 0%, ${alpha(card.color, 0.04)} 100%)`,
                      border: `1. 5px solid ${alpha(card.   color, 0.2)}`,
                      backdropFilter: "blur(12px)",
                      transition: "all 0.3s ease",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      "&:hover": {
                        boxShadow: `0 20px 40px ${alpha(card.color, 0.15)}`,
                        background: `linear-gradient(135deg, ${card.bgColor} 0%, ${alpha(card.color, 0.08)} 100%)`,
                        border: `1.5px solid ${alpha(card.color, 0.3)}`,
                      },
                    }}
                  >
                    <StatCard
                      title={card.   title}
                      value={card.value}
                      unit={card.unit}
                      status={card.status}
                      color={card.color}
                      icon={card.icon}
                    />
                  </Paper>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* BLOOD SUGAR CARD - ABOVE CHARTS */}
        <Box sx={{ px: { xs: 2, sm: 3, md: 4 }, mb: 8 }}>
          <Box
            sx={{
              animation: `${slideUp} 0.6s ease-out 0.6s both`,
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              "&:hover": {
                transform:  "translateY(-12px)",
              },
            }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 4,
                borderRadius: "24px",
                background:  `linear-gradient(135deg, rgba(255, 112, 67, 0.12) 0%, rgba(255, 87, 34, 0.06) 50%, rgba(255, 112, 67, 0.04) 100%)`,
                border: `2px solid ${alpha("#ff7043", 0.25)}`,
                backdropFilter: "blur(12px)",
                transition: "all 0.3s ease",
                "&:hover": {
                  boxShadow: `0 30px 60px ${alpha("#ff7043", 0.18)}`,
                  border: `2px solid ${alpha("#ff7043", 0.35)}`,
                  background: `linear-gradient(135deg, rgba(255, 112, 67, 0.15) 0%, rgba(255, 87, 34, 0.08) 50%, rgba(255, 112, 67, 0.06) 100%)`,
                },
              }}
            >
              <Grid container spacing={4} alignItems="center">
                <Grid size={{ xs: 12, sm:  6, md: 4 }}>
                 <Box
  sx={{
    display: "flex",
    alignItems: "center",
    gap: 3,
    flexWrap: "wrap",          // ⭐ KEY FIX
  }}
>
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: "50%",
                        background: `linear-gradient(135deg, ${alpha("#ff7043", 0.15)} 0%, ${alpha("#ff5722", 0.08)} 100%)`,
                        border: `3px solid ${alpha("#ff7043", 0.3)}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "2. 5rem",
                        animation: `${float} 3s ease-in-out infinite`,
                      }}
                    >
                      🧪
                    </Box>
                    <Box>
                      <Typography
                        sx={{
                          fontSize: "0.9rem",
                          fontWeight:  600,
                          color:   "#7a8fa0",
                          textTransform: "uppercase",
                          letterSpacing: "1px",
                        }}
                      >
                        Estimated Blood Sugar
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: "2. 5rem",
                          fontWeight:  800,
                          color: "#ff7043",
                          mt: 1,
                        }}
                      >
                        {displaySugar ?? "--"}

                      </Typography>
                      <Typography
                        sx={{
                          fontSize: "0.85rem",
                          color: "#7a8fa0",
                          mt: 0.5,
                        }}
                      >
                        mg/dL
                      </Typography>
                      {lastSugarTime && (
  <Typography
    sx={{
      fontSize: "0.7rem",
      color: "#7a8fa0",
      mt: 0.5,
    }}
  >
    Last calculated:{" "}
    {lastSugarTime.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })}
  </Typography>
)}
                      <Typography
  component="span"
  sx={{
    fontSize: "0.75rem",
    color: "text.secondary",
    mt: 0.5,
    display: "block",
  }}
>
  AI-Estimated • Not a medical diagnosis
</Typography>


                    </Box>
                    <Box sx={{ mt: 2 }}>
  <button
  onClick={handleCalculateBloodSugar}
  disabled={isCalculatingSugar}
  style={{
    padding: "10px 18px",
    borderRadius: "20px",
    border: "none",
    cursor: isCalculatingSugar ? "not-allowed" : "pointer",
    fontWeight: 600,
    background: isCalculatingSugar
      ? "linear-gradient(135deg, #bdbdbd, #9e9e9e)"
      : "linear-gradient(135deg, #ff7043, #ff5722)",
    color: "#fff",
    boxShadow: isCalculatingSugar
      ? "none"
      : "0 8px 20px rgba(255, 112, 67, 0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "200px",
      width: "100%",
  maxWidth: "220px",
  }}
>
  {isCalculatingSugar ? (
    <CircularProgress size={18} sx={{ color: "#fff" }} />
  ) : (
    "Calculate Blood Sugar"
  )}
</button>


</Box>

                  </Box>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 8 }}>
                  <Box>
                    <Box
                      sx={{
                        mb: 2,
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      <Box
                        sx={{
                          flex: 1,
                          height: 8,
                          borderRadius: "4px",
                          background: "linear-gradient(90deg, #4caf50 0%, #ff9800 40%, #f44336 100%)",
                          position: "relative",
                        }}
                      >
                        <Box
                          sx={{
                            position: "absolute",
                            left: `${Math.min(((bloodSugarAI?.estimated ?? 0) / 200) * 100, 100)}%`,
                            top: "-8px",
                            width: 24,
                            height: 24,
                            borderRadius: "50%",
                            backgroundColor:   "#ff7043",
                            boxShadow: "0 4px 12px rgba(255, 112, 67, 0.4)",
                            transform: "translateX(-50%)",
                          }}
                        />
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gap: 2,
                        mt: 3,
                      }}
                    >
                      <Box>
                        <Typography
                          sx={{
                            fontSize: "0.75rem",
                            fontWeight:   600,
                            color:   "#7a8fa0",
                            textTransform: "uppercase",
                          }}
                        >
                          Normal Range
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "1rem",
                            fontWeight:   700,
                            color:   "#26d07c",
                            mt: 0.5,
                          }}
                        >
                          70-100
                        </Typography>
                      </Box>
                      <Box>
                        <Typography
                          sx={{
                            fontSize:   "0.75rem",
                            fontWeight:  600,
                            color: "#7a8fa0",
                            textTransform: "uppercase",
                          }}
                        >
                          Pre-Diabetic
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "1rem",
                            fontWeight:   700,
                            color:   "#ff9100",
                            mt: 0.5,
                          }}
                        >
                          101-130
                        </Typography>
                      </Box>
                      <Box>
                        <Typography
                          sx={{
                            fontSize:  "0.75rem",
                            fontWeight:  600,
                            color:  "#7a8fa0",
                            textTransform: "uppercase",
                          }}
                        >
                          Critical
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "1rem",
                            fontWeight:  700,
                            color:  "#ff1744",
                            mt: 0.5,
                          }}
                        >
                          130+
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Grid>
              </Grid>

              {/* Status Badge */}
              <Box
                sx={{
                  mt: 3,
                  pt: 3,
                  borderTop: `1px solid ${alpha("#ff7043", 0.15)}`,
                  display: "flex",
                  alignItems:  "center",
                  gap:  2,
                }}
              >
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius:  "50%",
                    backgroundColor:
  bloodSugarRisk === "CRITICAL"
    ? "#ff1744"
    : bloodSugarRisk === "PRE-DIABETIC"
    ? "#ff9100"
    : "#26d07c",
                  }}
                />
                <Typography
                  sx={{
                    fontSize: "0.9rem",
                    fontWeight:  600,
                    color:  "#1e3a5f",
                  }}
                >
                  Status:{" "}
                  <span
                    style={{
                      color:
  bloodSugarRisk === "CRITICAL"
    ? "#ff1744"
    : bloodSugarRisk === "PRE-DIABETIC"
    ? "#ff9100"
    : "#26d07c",


                      fontWeight: 700,
                    }}
                  >
                    {bloodSugarRisk ?? "NOT CALCULATED"}
                  </span>
                </Typography>
              </Box>
            </Paper>
          </Box>
        </Box>

        {/* CHARTS SECTION TITLE */}
        <Box
          sx={{
            px: { xs: 2, sm: 3, md: 4 },
            mb: 4,
            display: "flex",
            alignItems: "center",
            gap:  2,
          }}
        >
          <Box
            sx={{
              width: 4,
              height: 24,
              borderRadius: "2px",
              background: "linear-gradient(180deg, #42a5f5 0%, #26d07c 100%)",
            }}
          />
          <Box>
            <Typography
              sx={{
                fontSize: "1.1rem",
                fontWeight:  700,
                color: "#1e3a5f",
                letterSpacing: "0.3px",
              }}
            >
              Health Trends Overview
            </Typography>
            <Typography
              sx={{
                fontSize: "0.8rem",
                color: "#7a8fa0",
                mt: 0.5,
              }}
            >
              24-hour monitoring data visualization
            </Typography>
          </Box>
        </Box>

        {/* CHARTS GRID */}
        <Box sx={{ px: { xs: 2, sm: 3, md: 4 }, pb: { xs: 4, sm: 5, md: 6 } }}>
          <Grid container spacing={3}>
            {chartData.map((chart, index) => (
              <Grid size={{ xs: 12, sm:  6, lg: 4 }} key={index}>
                <Box
                  sx={{
                    animation: `${slideUp} 0.6s ease-out ${chart.delay} both`,
                    transition: "all 0.3s ease",
                    height: "100%",
                    "&:hover": {
                      transform: "translateY(-8px)",
                    },
                  }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: "20px",
                      background: `linear-gradient(135deg, ${chart. bgColor} 0%, ${alpha(chart.color, 0.03)} 100%)`,
                      border: `1.5px solid ${alpha(chart.color, 0.15)}`,
                      backdropFilter: "blur(12px)",
                      transition: "all 0.3s ease",
                      height: "100%",
                      "&:hover": {
                        boxShadow: `0 20px 40px ${alpha(chart.color, 0.12)}`,
                        border: `1.5px solid ${alpha(chart.color, 0.25)}`,
                      },
                    }}
                  >
                    {chart.title === "Blood Pressure Trend" ? (
  <BloodPressureChart
    data={healthData}
    height={220}
  />
) : (
  <HealthChart
    title={chart.title}
    data={healthData}
    dataKey={chart.dataKey}
    color={chart.color}
    unit={chart.unit}
    height={220}
  />
)}
                  </Paper>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>
        {/* OVERALL HEALTH SNAPSHOT */}
<Grid size={{ xs: 12 }}>
  <Box
    sx={{
      animation: `${slideUp} 0.6s ease-out both`,
      transition: "all 0.3s ease",
      "&:hover": { transform: "translateY(-8px)" },
    }}
  >
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: "20px",
        background:
          "linear-gradient(135deg, rgba(66,165,245,0.06), rgba(38,208,124,0.04))",
        border: "1.5px solid rgba(66,165,245,0.2)",
        backdropFilter: "blur(12px)",
      }}
    >
      <OverallHealthChart
        latest={{
          ...latest,
          bloodSugar: displaySugar,
        }}
      />
    </Paper>
  </Box>
</Grid>

      </Box>
    </>
  );
}