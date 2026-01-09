import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { Paper, Typography, Box, alpha, useTheme } from "@mui/material";

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    return (
      <Paper
        elevation={3}
        sx={{
          p: 1.5,
          borderRadius: "8px",
          backgroundColor: alpha("#fff", 0.95),
          backdropFilter: "blur(10px)",
        }}
      >
        <Typography sx={{ fontSize: "0.875rem", fontWeight: 600 }}>
          {`${payload[0].value} ${unit}`}
        </Typography>
        <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
          {label}
        </Typography>
      </Paper>
    );
  }
  return null;
};

export default function HealthChart({
  title,
  data,
  dataKey,
  color,
  unit,
  height = 300,
}) {
  const theme = useTheme();

  const chartData = data.map((item) => ({
    ... item,
    time: item.timestamp
      ? new Date(item.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "",
  }));

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: "16px",
        background: `linear-gradient(135deg, ${alpha(color, 0.08)} 0%, ${alpha(
          color,
          0.04
        )} 100%)`,
        border: `2px solid ${alpha(color, 0.2)}`,
        overflow: "hidden",
        transition: "all 0.3s ease",
        "&:hover": {
          border: `2px solid ${alpha(color, 0.4)}`,
          boxShadow: `0 8px 24px ${alpha(color, 0.15)}`,
        },
      }}
    >
      <Typography
        sx={{
          fontSize:  "1rem",
          fontWeight: 700,
          mb: 2,
          color: "text.primary",
        }}
      >
        {title}
      </Typography>

      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={alpha(color, 0.2)}
            vertical={false}
          />
          <XAxis
            dataKey="time"
            stroke={alpha(theme.palette.text.primary, 0.4)}
            style={{ fontSize: "0.75rem" }}
            tickLine={false}
          />
          <YAxis
            stroke={alpha(theme.palette.text.primary, 0.4)}
            style={{ fontSize: "0.75rem" }}
            tickLine={false}
          />
          <Tooltip
            content={<CustomTooltip unit={unit} />}
            cursor={{
              stroke: alpha(color, 0.3),
              strokeWidth: 2,
            }}
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={3}
            fill={`url(#gradient-${dataKey})`}
            dot={false}
            isAnimationActive={true}
            animationDuration={800}
          />
        </AreaChart>
      </ResponsiveContainer>
    </Paper>
  );
}