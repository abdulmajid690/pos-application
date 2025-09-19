import { Routes, Route } from "react-router-dom";
import routes from "./lib/allRoutes";
import { Toaster } from "react-hot-toast";
import { DataProvider } from "./context/dataContext";

export default function App() {

  return (
    <DataProvider>
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={8}
        containerClassName=""
        containerStyle={{}}
        toastOptions={{
          className: "",
          duration: 5000,
          removeDelay: 1000,
        }}
      />
      <Routes>
        {routes.map((route: any, index: number) => {
          const { Element } = route;
          return <Route key={index} path={route.path} element={<Element />} />;
        })}
      </Routes>
    </DataProvider>
  );
}
