import { Button, Box, Typography } from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { parseCSV, parseExcel } from "../utils/parseFile";

export default function UploadData({ onDataLoaded }) {
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    let data = [];
    if (file.name.endsWith(".csv")) {
      data = await parseCSV(file);
    } else if (file.name.endsWith(".xlsx")) {
      data = await parseExcel(file);
    } else {
      alert("Unsupported file format");
      return;
    }

    onDataLoaded(data);
  };

  return (
    <Box>
      <Typography variant="h6" mb={1}>
        Upload Health Data
      </Typography>

      <Button
        variant="contained"
        component="label"
        startIcon={<UploadFileIcon />}
      >
        Upload CSV / Excel
        <input
          type="file"
          hidden
          accept=".csv,.xlsx"
          onChange={handleFileUpload}
        />
      </Button>
    </Box>
  );
}
