export const getHeartRateStatus = (hr) => {
  if (!hr) return "normal";
  if (hr > 110) return "critical";
  if (hr > 95) return "warning";
  return "normal";
};

export const getTemperatureStatus = (temp) => {
  if (!temp) return "normal";
  if (temp > 38.5) return "critical";
  if (temp > 37.5) return "warning";
  return "normal";
};

export const getSpo2Status = (spo2) => {
  if (!spo2) return "normal";
  if (spo2 < 92) return "critical";
  if (spo2 < 95) return "warning";
  return "normal";
};
