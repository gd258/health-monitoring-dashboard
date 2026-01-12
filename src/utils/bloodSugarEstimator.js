export const estimateBloodSugar = ({
  heartRate,
  temperature,
  systolic,
  diastolic,
  spo2,
}) => {
  if (
    !heartRate ||
    !temperature ||
    !systolic ||
    !diastolic ||
    !spo2
  ) {
    return null;
  }

  // Base healthy glucose level
  let glucose = 90;

  // Heart rate stress factor
  glucose += (heartRate - 70) * 0.4;

  // Fever effect
  if (temperature > 37) {
    glucose += (temperature - 37) * 10;
  }

  // Blood pressure stress
  glucose += (systolic - 120) * 0.2;
  glucose += (diastolic - 80) * 0.1;

  // Oxygen efficiency
  if (spo2 < 95) {
    glucose += (95 - spo2) * 2;
  }

  return Math.round(glucose);
};
