// import { useData } from "@/context/dataContext";
import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";

const Barcode_pdf = ({ data }: any) => {
  const styles = StyleSheet.create({
    page: {
      padding: 15,
      flexDirection: "column",
      flexWrap: "wrap",
    },
    gridContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },
    item: {
      width: "22%",
      marginBottom: 15,
      alignItems: "center",
    },
  });

  // Create Document Component
  const MyDocument = () => (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.gridContainer}>
          {data?.map((code: any, index: number) => {
            return (
              <View key={index} style={styles.item}>
                <Image
                  style={{
                    width: "100%",
                    height: 45,
                  }}
                  src={code}
                />
              </View>
            );
          })}
        </View>
      </Page>
    </Document>
  );
  return <MyDocument />;
};

export default Barcode_pdf;
