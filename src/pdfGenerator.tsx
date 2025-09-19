import fs from "fs";
import path from "path";
import { app } from "electron";
import React from "react";
import { renderToFile } from "@react-pdf/renderer";
import Barcode from "./pages/barcode/Barcode_pdf";

export const generatePdf = async (data: any) => {
 
  const downloadsPath = app.getPath("downloads");

  const fileName = `barcodes_${Date.now()}.pdf`;
  const filePath = path.join(downloadsPath, fileName);

  await renderToFile(<Barcode data={data} />, filePath);

  return filePath; 
};
