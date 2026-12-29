import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { AppLayout } from "@/app/AppLayout";
import { ATHLETES_PATH } from "@/app/paths";
import { ScreenErrorBoundary } from "@/app/ScreenErrorBoundary";

const SCREEN_LOADING_MESSAGE = "Carregando tela…";
const AthletesView = lazy(() => import("@/athletes/views/AthletesView"));
const screenFallback = <p role="status">{SCREEN_LOADING_MESSAGE}</p>;

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to={ATHLETES_PATH} replace />} />
        <Route
          path={ATHLETES_PATH}
          element={
            <ScreenErrorBoundary>
              <Suspense fallback={screenFallback}>
                <AthletesView />
              </Suspense>
            </ScreenErrorBoundary>
          }
        />
      </Route>
    </Routes>
  );
}
