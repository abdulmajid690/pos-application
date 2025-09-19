import { AppSidebar } from "@/components/appSidebar";

import { SidebarInset, SidebarProvider } from "@/components/sidebar";
import TopBar from "@/components/topBar";
import { useEffect } from "react";
import apiCall from "@/config/apiCall";

export default function Layout({ children }: { children: React.ReactNode }) {

  useEffect(() => {
    (
      async () => {
        if (typeof window != 'undefined') {
          let getUser = JSON.parse(sessionStorage.getItem('user'));

          if (getUser) {
            const getRoles = await apiCall(
              "get",
              "/backend/role",
              {},
              {},
              { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
            );
            if (getRoles?.code == 200) {
              const findRole = getRoles?.data?.rows?.find((role) => role?.id == getUser?.role_id);
              sessionStorage.setItem('user', JSON.stringify({ ...getUser, role: findRole }));
            }
          }
        }
      }
    )()
  }, []);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <TopBar />
        <div className="w-full h-full p-5">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
