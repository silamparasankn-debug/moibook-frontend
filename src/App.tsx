import GuestRoute from "@/common/auth/guest-route";
import ProtectedRoute from "@/common/auth/protected-route";
import AppLayout from "@/common/layout/app-layout";
import CalendarPage from "@/workflows/calendar";
import EcommercePage from "@/workflows/dashboard/ecommerce";
import FormElementsPage from "@/workflows/forms/form-elements";
import EventsPage from "@/workflows/moi/events";
import MemberDetailPage from "@/workflows/moi/member-detail";
import MembersPage from "@/workflows/moi/members";
import TransactionsPage from "@/workflows/moi/transactions";
import { BlankPage, Error404Page } from "@/workflows/system";
import ProfilePage from "@/workflows/profile";
import { AuthLayout, SignInPage, SignUpPage } from "@/workflows/auth";
import BarChartPage from "@/workflows/charts/bar-chart";
import LineChartPage from "@/workflows/charts/line-chart";
import Alerts from "@/workflows/ui-elements/alerts";
import Avatars from "@/workflows/ui-elements/avatars";
import Badges from "@/workflows/ui-elements/badges";
import Buttons from "@/workflows/ui-elements/buttons";
import Images from "@/workflows/ui-elements/images";
import Videos from "@/workflows/ui-elements/videos";
import "flatpickr/dist/flatpickr.css";
import { Route, Routes } from "react-router";

export default function App() {
  return (
    <Routes>
      {/* Protected dashboard */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<EcommercePage />} />

          {/* MOI app pages (Django API) */}
          <Route path="/members" element={<MembersPage />} />
          <Route path="/member/:slug" element={<MemberDetailPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />

          {/* Others Page */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/blank" element={<BlankPage />} />

          {/* Forms */}
          <Route path="/form-elements" element={<FormElementsPage />} />

          {/* Ui Elements */}
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/avatars" element={<Avatars />} />
          <Route path="/badge" element={<Badges />} />
          <Route path="/buttons" element={<Buttons />} />
          <Route path="/images" element={<Images />} />
          <Route path="/videos" element={<Videos />} />

          {/* Charts */}
          <Route path="/line-chart" element={<LineChartPage />} />
          <Route path="/bar-chart" element={<BarChartPage />} />
        </Route>
      </Route>

      {/* Auth Layout */}
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
        </Route>
      </Route>

      {/* Full-width / Error / Status Pages */}
      <Route path="/error-404" element={<Error404Page />} />

      {/* Fallback Route */}
      <Route path="*" element={<Error404Page />} />
    </Routes>
  );
}
