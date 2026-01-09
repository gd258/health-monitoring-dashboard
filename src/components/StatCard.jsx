import { Box, Paper, Typography, alpha, useTheme } from "@mui/material";
import { keyframes } from "@mui/system";

const glow = keyframes`
  0%, 100% {
    box-shadow: 0 0 20px ${alpha("#1e88e5", 0.3)};
  }
  50% {
    box-shadow: 0 0 30px ${alpha("#1e88e5", 0.5)};
  }
`;

const slideInNumber = keyframes`
  from {
    opacity: 0;
    transform: scale(0.5);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

export default function StatCard({
  title,
  value,
  unit,
  status,
  color = "#1e88e5",
  icon = "📊",
}) {
  const theme = useTheme();

  const getStatusColor = () => {
    switch (status?. toLowerCase()) {
      case "critical":
        return "#ff1744";
      case "warning": 
        return "#ff9100";
      case "normal":
        return "#00e676";
      default:
        return "#9e9e9e";
    }
  };

  const getStatusLabel = () => {
    switch (status?.toLowerCase()) {
      case "critical":
        return "Critical";
      case "warning": 
        return "Warning";
      case "normal":
        return "Normal";
      default:
        return "Unknown";
    }
  };

  const statusColor = getStatusColor();

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: "16px",
        background: `linear-gradient(135deg, ${alpha(color, 0.08)} 0%, ${alpha(
          color,
          0.04
        )} 100%)`,
        border: `2px solid ${alpha(color, 0.2)}`,
        position: "relative",
        overflow: "hidden",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        "&:hover": {
          border: `2px solid ${alpha(color, 0.4)}`,
          transform: "translateY(-8px)",
          boxShadow: `0 12px 24px ${alpha(color, 0.2)}`,
        },
      }}
    >
      {/* Background Glow Effect */}
      <Box
        sx={{
          position: "absolute",
          top: "-50%",
          right: "-50%",
          width: "200%",
          height: "200%",
          background: `radial-gradient(circle, ${alpha(
            color,
            0.1
          )} 0%, transparent 70%)`,
          opacity: 0.5,
          pointerEvents: "none",
        }}
      />

      {/* Icon and Title */}
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          mb: 2,
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: "0.875rem",
              fontWeight: 600,
              color: "text.secondary",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              mb: 0.5,
            }}
          >
            {title}
          </Typography>
        </Box>
        <Typography sx={{ fontSize: "1.75rem" }}>{icon}</Typography>
      </Box>

      {/* Value */}
      <Box sx={{ mb: 2 }}>
        <Typography
          sx={{
            fontSize: { xs: "2rem", sm: "2.5rem" },
            fontWeight: 700,
            background: `linear-gradient(135deg, ${color} 0%, ${alpha(
              color,
              0.7
            )} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            animation: `${slideInNumber} 0.5s ease-out`,
            letterSpacing: "-1px",
          }}
        >
          {value !== undefined && value !== null ? value : "—"}
        </Typography>
        <Typography
          sx={{
            fontSize: "0.875rem",
            color: "text.secondary",
            fontWeight: 500,
            mt: 0.5,
          }}
        >
          {unit}
        </Typography>
      </Box>

      {/* Status Badge */}
      <Box
        sx={{
          display: "inline-flex",
          alignItems:  "center",
          gap: 0.75,
          px: 1.5,
          py: 0.75,
          borderRadius: "12px",
          background: alpha(statusColor, 0.15),
          border: `1px solid ${alpha(statusColor, 0.4)}`,
        }}
      >
        <Box
          sx={{
            width:  8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: statusColor,
            animation: status?. toLowerCase() === "critical"
              ? `${keyframes`
              0%, 100% { opacity: 1; }
              50% { opacity: 0.4; }
            `} 1s infinite`
              :  "none",
          }}
        />
        <Typography
          sx={{
            fontSize: "0.75rem",
            fontWeight: 700,
            color: statusColor,
            textTransform:  "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          {getStatusLabel()}
        </Typography>
      </Box>
    </Paper>
  );
}