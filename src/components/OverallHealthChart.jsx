import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Box, Typography } from "@mui/material";

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;

  const p = payload[0].payload;

  return (
    <Box
      sx={{
        background: "#fff",
        p: 1.5,
        borderRadius: "10px",
        boxShadow: "0 8px 30px rgba(0,0,0,0.15)",
      }}
    >
      <Typography fontWeight={700}>{p.name}</Typography>
      <Typography sx={{ color: p.color }}>
        {p.value} {p.unit}
      </Typography>
    </Box>
  );
};

export default function OverallHealthChart({ latest }) {
  if (!latest) return null;

  const data = [
    {
      name: "Heart Rate",
      value: latest.heartRate,
      unit: "BPM",
      color: "#ff1744",
    },
    {
      name: "Temperature",
      value: latest.temperature,
      unit: "°C",
      color: "#ff9100",
    },
    {
      name: "SpO₂",
      value: latest.spo2,
      unit: "%",
      color: "#26d07c",
    },
    {
      name: "Systolic BP",
      value: latest.systolic,
      unit: "mmHg",
      color: "#ab47bc",
    },
    {
      name: "Diastolic BP",
      value: latest.diastolic,
      unit: "mmHg",
      color: "#7e57c2",
    },
    {
      name: "Blood Sugar",
      value: latest.bloodSugar,
      unit: "mg/dL",
      color: "#ff7043",
    },
  ];

  return (
    <>
      <Typography fontWeight={700} sx={{ mb: 1 }}>
        Overall Health Snapshot (Latest)
      </Typography>

      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />

          <Line
            type="monotone"
            dataKey="value"
            stroke="#cfd8dc"
            strokeWidth={2}
            dot={(props) => {
              const { cx, cy, payload } = props;
              return (
                <circle
                  cx={cx}
                  cy={cy}
                  r={6}
                  fill={payload.color}
                  stroke="#fff"
                  strokeWidth={2}
                />
              );
            }}
          />
        </LineChart>
      </ResponsiveContainer>

      <Typography
        sx={{ fontSize: "0.75rem", color: "#7a8fa0", mt: 1 }}
      >
        Visual comparison only • Values shown in real units
      </Typography>
    </>
  );
}
