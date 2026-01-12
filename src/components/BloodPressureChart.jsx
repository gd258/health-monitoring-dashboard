import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { Box, Typography, Paper } from "@mui/material";
import { alpha } from "@mui/material/styles";

export default function BloodPressureChart({
  data,
  height = 220,
}) {
  return (
    /* OUTER LAYER (matches other charts) */
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: "20px",
        height: "100%",
        background: `linear-gradient(
          135deg,
          ${alpha("#ab47bc", 0.10)} 0%,
          ${alpha("#ab47bc", 0.04)} 100%
        )`,
        border: `1.5px solid ${alpha("#ab47bc", 0.18)}`,
        backdropFilter: "blur(12px)",
        transition: "all 0.3s ease",
        "&:hover": {
          boxShadow: `0 20px 40px ${alpha("#ab47bc", 0.15)}`,
          border: `1.5px solid ${alpha("#ab47bc", 0.30)}`,
        },
      }}
    >
      {/* INNER LAYER (chart surface) */}
      <Box
        sx={{
          p: 2,
          borderRadius: "14px",
          height: "100%",
          background: `linear-gradient(
          135deg,
          ${alpha("#ab47bc", 0.10)} 0%,
        )`,
        }}
      >
        <Typography
          sx={{
            fontSize: "0.95rem",
            fontWeight: 700,
            color: "#1e3a5f",
            mb: 1,
          }}
        >
          Blood Pressure Trend
        </Typography>

        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              opacity={0.35}
            />

            <XAxis
              dataKey="timestamp"
              tick={{ fontSize: 11 }}
            />

            <YAxis
              domain={[60, 180]}
              tick={{ fontSize: 11 }}
              unit=" mmHg"
            />

            <Tooltip
              formatter={(value, name) =>
                name === "systolic"
                  ? [`${value} mmHg`, "Systolic"]
                  : [`${value} mmHg`, "Diastolic"]
              }
            />

            <Legend
              formatter={(value) =>
                value === "systolic" ? "Systolic" : "Diastolic"
              }
            />

            {/* SYSTOLIC – warm red */}
            <Line
              type="monotone"
              dataKey="systolic"
              stroke="#ef5350"
              strokeWidth={3}
              dot={false}
            />

            {/* DIASTOLIC – warm orange */}
            <Line
              type="monotone"
              dataKey="diastolic"
              stroke="#ff9800"
              strokeWidth={3}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}
