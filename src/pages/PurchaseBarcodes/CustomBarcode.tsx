import { Card, CardHeader } from "@/components/card";
import Layout from "@/layout/layout";
import { useState, useEffect } from "react";
import apiCall from "@/config/apiCall";
import { MultiSelect } from "@/components/multi-select";
import { useLocation, useNavigate } from "react-router-dom";
import Barcode from "react-barcode";
import { Button } from "@/components/button";

// Define a type for purchase details
interface PurchaseDetail {
  id: number;
  sku: string;
  quantity: string;
  product?: { title?: string };
  variation_ids?: string;
  [key: string]: any;
}

const CustomBarcode = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [purchases, setPurchases] = useState<PurchaseDetail[]>(
    location?.state?.selectedPurchases?.length > 0
      ? location?.state?.selectedPurchases
      : []
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [variations, setVariations] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        if (!location?.state) {
          const token = sessionStorage.getItem("token");
          const response = await apiCall(
            "get",
            "/backend/productPurchase",
            {},
            {},
            { "x-access-token": token ? JSON.parse(token) : "" }
          );
          if (response?.code == 200) {
            setPurchases(
              response.data?.rows?.flatMap(
                (purchase: any) =>
                  purchase?.productPurchases as PurchaseDetail[]
              )
            );
          }
        }
      } catch (error: any) {
        // error is not used
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const token = sessionStorage.getItem("token");
        // Fetch variations
        const vRes = await apiCall(
          "get",
          "/backend/variant",
          {},
          {},
          { "x-access-token": token ? JSON.parse(token) : "" }
        );
        if (vRes?.code === 200) setVariations(vRes.data?.rows || []);
        // Fetch colors
        const cRes = await apiCall(
          "get",
          "/backend/color",
          {},
          {},
          { "x-access-token": token ? JSON.parse(token) : "" }
        );
        if (cRes?.code === 200) setColors(cRes.data?.rows || []);
      } catch {}
    })();
  }, []);

  function getVariantColorNames(purchase: PurchaseDetail) {
    try {
      const variationArr = JSON.parse(purchase.variation_ids || "[]");
      if (Array.isArray(variationArr) && variationArr.length > 0) {
        const v = variationArr[0];
        const variant = variations.find((item) => item.id === v.variation_id);
        const color = colors.find((item) => item.id === v.color_id);
        return `${variant?.title}-${color?.title}`;
      }
    } catch {}
    return "";
  }

  const options = purchases.map((purchase) => ({
    label: `${purchase.product?.title || ""} (${
      purchase.sku
    }) ${getVariantColorNames(purchase)}`,
    value: purchase.id.toString(),
  }));

  const selectedPurchases = purchases.filter((p) =>
    selected.includes(p.id.toString())
  );

  const handlePrintBarcodes = () => {
    let arr = [];
    const barcodes = [];
    // console.log("arr", arr);
    // return

    // // Generate barcodes from purchase data
    // if (location?.state?.selectedPurchases?.length > 0) {
    //   arr = location?.state?.selectedPurchases;
    // } else {
    //   arr = selectedPurchases;
    // }

    selectedPurchases?.forEach((productPurchase: any) => {
      const product = productPurchase.product;
      const quantity = productPurchase.quantity || 1;
      const sku = productPurchase.sku || product?.sku;

      const variation = JSON.parse(productPurchase.variation_ids)?.[0] || null;

      let productDisplayName = product?.title || "Unknown Product";

      const colorTitle = product.productColors?.find(
        (color) => color.id === variation?.color_id
      )?.short_name;

      const sizeTitle = product.productVariations?.find(
        (productVariation) => productVariation.id == variation?.variation_id
      )?.short_name;

      if (colorTitle || sizeTitle) {
        const variantInfo = [];
        if (sizeTitle) variantInfo.push(sizeTitle);
        if (colorTitle) variantInfo.push(colorTitle);
        productDisplayName += `-${variantInfo.join("-")}`;
      }

      if (sku) {
        for (let i = 0; i < quantity; i++) {
          barcodes.push({
            code: sku,
            price: productPurchase.sale_price || product?.sale_price || 0,
            product: productDisplayName,
          });
        }
      }
    });

    // Chunk barcodes into pages of 36 (4 columns × 9 rows)
    const barcodePages = [];
    for (let i = 0; i < barcodes.length; i += 36) {
      barcodePages.push(barcodes.slice(i, i + 36));
    }

    // Create barcode preview HTML
    const barcodeHTML = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Barcodes</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 20px;
                background-color: #f5f5f5;
              }
              .header {
                text-align: center;
                margin-bottom: 30px;
                background: white;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              }
              .page {
                page-break-after: always;
                margin-bottom: 40px;
              }
              .page:last-child {
                page-break-after: avoid;
              }
              .barcode-container {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 15px;
                margin-top: 20px;
                max-width: 100%;
              }
              .barcode-item {
                background: white;
                padding: 8px;
                border-radius: 4px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              
                width: 100%;
                height: auto;
                max-width: 200px;
              }
              .product-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 10px;
                font-size: 12px;
                font-weight: bold;
                color: #000;
              }
              .product-name {
                flex: 1;
                text-align: left;
                line-height: 1.2;
                font-size: 11px;
                margin-left: 10px;
              }
              .product-price {
                font-size: 12px;
                font-weight: bold;
                margin-right: 10px;
              }
              .barcode-svg {
                width: 100%;
                margin: 5px 0;
                text-align: center;
              }
              .barcode-code {
                text-align: center;
                font-size: 10px;
                font-weight: 700;
                margin-top: 5px;
                letter-spacing: 1px;
              }
              .no-barcodes {
                text-align: center;
                color: #666;
                font-style: italic;
                background: white;
                padding: 40px;
                border-radius: 8px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              }
              @media print {
                body { background: white; padding: 10px; }
                .barcode-container { gap: 8px; }
                .barcode-item { 
                  box-shadow: none; 
                  border: none;
                  margin-bottom: 5px;
                  page-break-inside: avoid;
                  max-width: none;
                }
                .header { display: none; }
                .page { margin-bottom: 0; }
              }
            </style>
            <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
          </head>
          <body>
            <div class="header">
              <h1>Purchase Barcodes</h1>
              <p><strong>Total Barcodes:</strong> ${barcodes.length}</p>
              <p><strong>Pages:</strong> ${barcodePages.length}</p>
              <button class="print-btn">Print</button>
            </div>
            
            ${
              barcodes.length > 0
                ? barcodePages
                    .map(
                      (pageItems, pageIndex) => `
              <div class="page">
                <div class="barcode-container">
                  ${pageItems
                    .map((barcode, itemIndex) => {
                      const globalIndex = pageIndex * 36 + itemIndex;
                      return `
                      <div class="barcode-item">
                        <div class="product-header">
                          <div class="product-name">${barcode.product}</div>
                          <div class="product-price">${barcode.price}</div>
                        </div>
                        <div class="barcode-svg">
                          <svg id="barcode-${globalIndex}"></svg>
                        </div>
                        <div class="barcode-code">${barcode.code}</div>
                      </div>
                    `;
                    })
                    .join("")}
                </div>
              </div>
            `
                    )
                    .join("")
                : `
              <div class="no-barcodes">
                <h3>No Barcodes Available</h3>
                <p>This purchase doesn't have any products with valid SKU/barcode information.</p>
              </div>
            `
            }
              
            <script>
              // Generate barcodes after DOM is loaded
              document.addEventListener('DOMContentLoaded', function() {
                ${barcodes
                  .map(
                    (barcode, index) => `
                  JsBarcode("#barcode-${index}", "${barcode.code}", {
                    format: "CODE128",
                    width: 1.2,
                    height: 40,
                    fontSize: 0,
                    margin: 0,
                    displayValue: false
                  });
                `
                  )
                  .join("")}
              });

              const btn = document.querySelector('.print-btn');
              btn.addEventListener('click', () => {
                window.print();
              })
            </script>
          </body>
          </html>
        `;

    // Open in new tab
    const newWindow = window.open("", "_blank");
    if (newWindow) {
      newWindow.document.write(barcodeHTML);
      newWindow.document.close();
    } else {
      alert("Please allow popups to preview barcodes");
    }
  };

  console.log("location", location);

  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-borderColor">
            <h2 className="text-primary text-2xl font-semibold">
              Custom Barcodes
            </h2>
            <Button
              variant="outline"
              className="text-primary"
              disabled={selectedPurchases.length === 0}
              onClick={
                handlePrintBarcodes
                // () =>
                // {
                // Flatten selectedPurchases by quantity for print page
                // const barcodesToPrint = selectedPurchases.flatMap(
                //   (purchase) => {
                //     const quantity = parseInt(purchase.quantity, 10) || 1;
                //     return Array.from({ length: quantity }).map(() => purchase);
                //   }
                // );
                // navigate("/PurchaseBarcodes/PrintBarcodes", {
                //   state: { selectedPurchases: barcodesToPrint },
                // });
                //   }
              }
            >
              Print Selected
            </Button>
          </CardHeader>
          <div className="p-4">
            <MultiSelect
              options={options}
              onValueChange={setSelected}
              placeholder="Search & select purchases..."
              maxCount={5}
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              {selectedPurchases.map((purchase) => {
                const quantity = parseInt(purchase.quantity, 10) || 1;
                return Array.from({ length: quantity }).map((_, idx) => (
                  <div
                    key={`${purchase.id}-${idx}`}
                    className="flex flex-col items-center p-2"
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="mt-2 text-xs font-semibold">
                        {purchase.product?.title}-
                        {getVariantColorNames(purchase)}
                      </span>
                      <span className="mt-2 text-xs font-semibold">
                        {purchase.sale_price}
                      </span>
                    </div>
                    <Barcode
                      value={purchase.sku}
                      format="CODE128"
                      width={1.3}
                      height={50}
                      displayValue={false}
                      margin={0}
                    />
                    <span className="text-xs text-muted-foreground mt-2">
                      {purchase.sku}
                    </span>
                  </div>
                ));
              })}
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default CustomBarcode;
