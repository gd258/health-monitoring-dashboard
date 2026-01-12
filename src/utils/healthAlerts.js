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

export const getHumidityStatus = (h) => {
  if (!h) return "normal";
  if (h > 70 || h < 30) return "warning";
  return "normal";
};

export const getBloodPressureStatus = (sys, dia) => {
  if (!sys || !dia) return "normal";
  if (sys > 140 || dia > 90) return "critical";
  if (sys > 130 || dia > 85) return "warning";
  return "normal";
};
