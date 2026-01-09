export const checkAlerts = (row) => {
  const alerts = [];

  if (row.heartRate > 100) alerts.push("High Heart Rate");
  if (row.temperature > 38) alerts.push("High Temperature");
  if (row.spo2 < 94) alerts.push("Low SpO₂");

  return alerts;
};
