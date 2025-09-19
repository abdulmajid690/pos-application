import { app, BrowserWindow, screen, ipcMain } from "electron";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import {
  ThermalPrinter,
  PrinterTypes,
  CharacterSet,
  BreakLine,
} from "node-thermal-printer";
import path from "path";
import { generatePdf } from "../src/pdfGenerator";

createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, "..");
const isDev = process.env.NODE_ENV === "development";

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];

export const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
export const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, "public")
  : RENDERER_DIST;

if (process.platform === "darwin") {
  app.name = "Binary POS";
}

let win: BrowserWindow | null;
console.log("isDev:", isDev);
function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;
  win = new BrowserWindow({
    width,
    height,
    title: "Binary POS",
    icon: path.join(__dirname, "icon.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs"),
      nodeIntegration: false, // Generally, for security, it's better to keep this false
      contextIsolation: true, // Enable context isolation
    },
  });

  // Test active push message to Renderer-process.
  win.webContents.on("did-finish-load", () => {
    win?.webContents.send("main-process-message", new Date().toLocaleString());
  });

  if (isDev) {
    win.loadURL("http://localhost:5173"); // Vite default port
  } else {
    win
      .loadFile(path.join(__dirname, "../dist/index.html"))
      .catch((err) => console.error("Error loading index.html:", err));
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});

app.on("activate", () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.whenReady().then(() => {
  createWindow();

  ipcMain.on("print-receipt", async (event, data) => {
    console.log(event, data, "data and event");

    try {
      console.log(event, data, "data and event");
      const printer = new ThermalPrinter({
        type: PrinterTypes.EPSON,
        interface: `tcp://${data?.printerSetting?.IP}:${data?.printerSetting?.port}`,
        characterSet: CharacterSet.PC852_LATIN2,
        removeSpecialCharacters: false,
        lineCharacter: "=",
        breakLine: BreakLine.WORD,
        options: { timeout: 5000 },
      });

      let isConnected = await printer.isPrinterConnected();
      console.log("Printer connected:", isConnected);

      let now = new Date();
      let formattedDate = now.toLocaleDateString("en-GB");
      let formattedTime = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      });

      printer.alignCenter();
      printer.bold(true);
      printer.setTextSize(0, 0);
      printer.println(data?.company_name);
      printer.bold(false);
      printer.println(data?.branch_name);
      printer.println(data?.address);
      printer.println(`Contact No: ${data?.phone_number}`);
      printer.println(`Reference No: ${data?.reference_no}`);
      printer.println(`Date: ${formattedDate} | Time: ${formattedTime}`);
      printer.drawLine();
      printer.alignLeft();

      printer.println("QTY  ITEM                UNIT   PRICE    TOTAL");
      printer.drawLine();

      data.items.forEach((item) => {
        let qty = String(item.qty).padEnd(4, " ");
        let name = item.item.substring(0, 18).padEnd(18, " ");
        let unit = String(item.unit).padStart(3, " ");
        let price = parseFloat(item.price).toFixed(2).padStart(10, " ");
        let total = parseFloat(item.totalPrice).toFixed(2).padStart(9, " ");

        printer.setTextSize(0, 0);

        let row = `${qty} ${name} ${unit} ${price} ${total}`;
        printer.println(row);
        if (item.variation || item.color) {
          let variantColor = `(${item?.variation}, ${item?.color})`.substring(
            0,
            32
          );

          printer.bold(false);
          printer.println("     " + variantColor);
          printer.setTextSize(0, 0);
        }
      });

      printer.drawLine();

      const formatRight = (label, amount) =>
        `${label.padEnd(10)} ${parseFloat(amount)
          .toFixed(2)
          .padStart(10, " ")}`;

      printer.alignRight();
      printer.println(formatRight("Subtotal:", data.beforeDiscount));
      printer.println(formatRight("Tax:", data.tax));
      printer.println(formatRight("Discount:", data.discount));

      printer.drawLine();

      printer.bold(true);
      printer.println(formatRight("Total:", data.total));
      printer.bold(false);
      printer.drawLine();

      printer.alignCenter();
      printer.println(`For More Info Visit Our Website`);
      printer.println(data?.business_url);
      printer.println("Thank you for shopping!");

      printer.cut();
      printer.openCashDrawer();

      await printer.execute();
      console.log("Printer job done");
    } catch (error) {
      console.error("Error printing:", error);
    }
  });

  ipcMain.on("print-closing-summary", async (event, data) => {
    console.log(data, "dataaaaaaaaaaaaaaaaaaaaaaa");
    try {
      const printer = new ThermalPrinter({
        type: PrinterTypes.EPSON,
        interface: `tcp://${data?.printerSetting?.IP}:${data?.printerSetting?.port}`,
        characterSet: CharacterSet.PC852_LATIN2,
        removeSpecialCharacters: false,
        lineCharacter: "=",
        breakLine: BreakLine.WORD,
        options: { timeout: 5000 },
      });

      const now = new Date();
      const formattedDate = now.toLocaleDateString("en-GB");
      const formattedTime = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      });

      // Header
      printer.alignCenter();
      printer.bold(true);
      printer.println(data?.company_name);
      printer.bold(false);
      printer.println(data?.branch_name);
      printer.println(data?.address);
      printer.println(`Contact No: ${data?.phone_number}`);
      printer.println(`Reference No: ${data?.reference_no}`);
      printer.println(`Date: ${formattedDate} | Time: ${formattedTime}`);
      printer.drawLine();

      const printSection = (title, items, summary, type = "") => {
        if (!items || !items.length) return;

        printer.alignCenter();
        printer.bold(true);
        printer.println(title);
        printer.bold(false);
        printer.drawLine();

        printer.alignLeft();
        printer.println("QTY  ITEM                                TOTAL");
        printer.drawLine();

        let total = 0;

        items.forEach((item) => {
          const qty = String(item.qty).padEnd(4);
          const name = item.item.substring(0, 24).padEnd(34);
          const price = parseFloat(item.totalPrice).toFixed(2).padStart(8);
          total += parseFloat(item.totalPrice);
          printer.println(`${qty} ${name}${price}`);
        });

        printer.drawLine();

        if (type === "refund") {
          printer.alignRight();
          printer.println(
            `Total CASH REFUND SUMMARY: ${parseFloat(
              summary.TotalCashRefunds || 0
            ).toFixed(2)}`
          );
        } else if (summary) {
          printer.alignLeft();
          printer.println(
            `Order Amount       : ${parseFloat(
              summary.totalOrderAmount
            ).toFixed(2)}`
          );
          printer.println(
            `Discount Amount    : ${parseFloat(
              summary.totalDiscountAmount
            ).toFixed(2)}`
          );
          printer.println(
            `Tax Amount         : ${parseFloat(summary.totalTaxAmount).toFixed(
              2
            )}`
          );
          printer.println(
            `After Discount     : ${parseFloat(
              summary.totalAfterDiscountAmount
            ).toFixed(2)}`
          );
          printer.alignRight();
          printer.println(
            `Total ${title}: ${parseFloat(
              summary.totalAfterDiscountAmount
            ).toFixed(2)}`
          );
        }

        printer.drawLine();
      };

      // Print CASH SALES
      printSection("CASH SALE SUMMARY", data.cashSales, {
        totalOrderAmount: data.totalCashOrderAmount,
        totalDiscountAmount: data.totalCashDiscountAmount,
        totalTaxAmount: data.totalCashTaxAmount,
        totalAfterDiscountAmount: data.totalCashAfterDiscountAmount,
      });

      // Print CASH REFUND

      printSection(
        "CASH REFUND SUMMARY",
        data.refunds,
        {
          TotalCashRefunds: data.totalCashRefunds,
        },
        "refund"
      );

      // Print CARD SALES
      printSection("CARD SALE SUMMARY", data.cardSales, {
        totalOrderAmount: data.totalCardOrderAmount,
        totalDiscountAmount: data.totalCardDiscountAmount,
        totalTaxAmount: data.totalCardTaxAmount,
        totalAfterDiscountAmount: data.totalCardAfterDiscountAmount,
      });

      // TOTAL CASH + CARD
      const netTotal =
        parseFloat(data.totalCashAfterDiscountAmount || 0) +
        parseFloat(data.totalCardAfterDiscountAmount || 0) - parseFloat(data.totalCashRefunds || 0);

      printer.alignCenter();
      printer.drawLine();
      printer.bold(true);
      printer.println(
        `TOTAL EXPENSE: ${(
          data.totalExpenseAmount
        ).toFixed(2)}`
      );
      printer.println(
        `AFTER REFUNDED CASH AMOUNT: ${(
          data.totalCashAfterDiscountAmount -
          data.totalCashRefunds
        ).toFixed(2)}`
      );
      printer.println(`TOTAL CASH + CARD AMOUNT: ${netTotal.toFixed(2)}`);
      printer.bold(false);
      printer.drawLine();

      // Footer
      printer.println("For More Info Visit Our Website");
      printer.println(data?.business_url);
      printer.println("Thank you for shopping!");
      printer.cut();
      printer.openCashDrawer();

      await printer.execute();
      console.log("Printer job done");
    } catch (error) {
      console.error("Error printing:", error);
    }
  });

  ipcMain.handle("generate-pdf", async (event, data) => {
    const pdfPath = await generatePdf(data);
    return pdfPath;
  });
});

// Menu.setApplicationMenu(null);
