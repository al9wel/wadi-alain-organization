import { createBrowserRouter } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { ACTIONS } from "@/constants/permissions";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LandingPage } from "@/features/landing/pages/LandingPage";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { ForgotPasswordPage } from "@/features/auth/pages/ForgotPasswordPage";
import { ChangePasswordPage } from "@/features/auth/pages/ChangePasswordPage";
import { PasswordChangedPage } from "@/features/auth/pages/PasswordChangedPage";
import { MainPage } from "@/features/main/pages/MainPage";
import { ArchivePage } from "@/features/archive/pages/ArchivePage";
import { ArchiveFolderPage } from "@/features/archive/pages/ArchiveFolderPage";
import { ArchiveUploadPage } from "@/features/archive/pages/ArchiveUploadPage";
import { SharedLinksPage } from "@/features/archive/pages/SharedLinksPage";
import { RecycleBinPage } from "@/features/recycle-bin/pages/RecycleBinPage";
import { DepartmentsPage } from "@/features/departments/pages/DepartmentsPage";
import { RolesPage } from "@/features/roles/pages/RolesPage";
import { UsersLayout } from "@/features/users/layouts/UsersLayout";
import { UsersPage } from "@/features/users/pages/users/UsersPage";
import { AttachmentsPage } from "@/features/users/pages/attachment/AttachmentsPage";
import { ActivityLogsPage } from "@/features/activity-logs/pages/ActivityLogsPage";
import { ProfilePage } from "@/features/profile/pages/ProfilePage";
import { EditProfilePage } from "@/features/profile/pages/EditProfilePage";
import { SettingsPage } from "@/features/settings/pages/SettingsPage";
import { Unauthorized } from "@/app/pages/Unauthorized";
import { ErrorState } from "@/app/pages/ErrorState";
import { NotFound } from "@/app/pages/NotFound";
import { ProtectedRoute, PublicRoute, UserAttachmentsRoute } from "./guards";

export const router = createBrowserRouter([
  // Landing Page (/)
  {
    path: ROUTES.PUBLIC.ROOT,
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <LandingPage />,
      },
    ],
  },

  // Auth Routes (/auth, /auth/forgot-password, /auth/change-password, /auth/password-changed)
  {
    element: <PublicRoute />,
    children: [
      {
        path: ROUTES.PUBLIC.AUTH,
        element: <LoginPage />,
      },
      {
        path: ROUTES.PUBLIC.FORGOT_PASSWORD,
        element: <ForgotPasswordPage />,
      },
      {
        path: ROUTES.PUBLIC.CHANGE_PASSWORD,
        element: <ChangePasswordPage />,
      },
      {
        path: ROUTES.PUBLIC.PASSWORD_CHANGED,
        element: <PasswordChangedPage />,
      },
    ],
  },

  // Standalone Unauthorized (/unauthorized)
  {
    path: ROUTES.PUBLIC.UNAUTHORIZED,
    element: <Unauthorized fullScreen />,
  },

  // Protected Dashboard Routes (/dashboard)
  // يسمح لجميع المستخدمين المسجلين بالدخول، ويتم التحكم بالصفحات بواسطة الصلاحيات (RBAC)
  {
    path: ROUTES.DASHBOARD.ROOT,
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        errorElement: <ErrorState />,
        children: [
          {
            index: true,
            element: <MainPage />,
          },
          {
            element: <ProtectedRoute requiredPermissions={[ACTIONS.ARCHIVE_VIEW]} />,
            children: [
              {
                path: ROUTES.DASHBOARD.ARCHIVE.split("/").pop(),
                element: <ArchivePage />,
              },
              {
                path: "archive/folders/:folderId",
                element: <ArchiveFolderPage />,
              },
            ],
          },
          {
            element: <ProtectedRoute requiredPermissions={[ACTIONS.ARCHIVE_UPLOAD_FILES]} />,
            children: [
              {
                path: "archive/upload",
                element: <ArchiveUploadPage />,
              },
            ],
          },
          {
            element: (
              <ProtectedRoute
                requiredPermissions={[
                  ACTIONS.SHARED_LINKS_VIEW,
                  ACTIONS.SHARED_LINKS_UPDATE,
                  ACTIONS.SHARED_LINKS_REVOKE,
                ]}
              />
            ),
            children: [
              {
                path: "archive/shares",
                element: <SharedLinksPage />,
              },
            ],
          },
          {
            element: <ProtectedRoute requiredPermissions={[ACTIONS.RECYCLE_BIN_VIEW]} />,
            children: [
              {
                path: ROUTES.DASHBOARD.RECYCLE_BIN.split("/").pop(),
                element: <RecycleBinPage />,
              },
            ],
          },
          {
            element: <ProtectedRoute requiredPermissions={[ACTIONS.DEPARTMENTS_VIEW]} />,
            children: [
              {
                path: ROUTES.DASHBOARD.DEPARTMENTS.split("/").pop(),
                element: <DepartmentsPage />,
              },
            ],
          },
          {
            element: <ProtectedRoute requiredPermissions={[ACTIONS.ROLES_VIEW]} />,
            children: [
              {
                path: ROUTES.DASHBOARD.ROLES.split("/").pop(),
                element: <RolesPage />,
              },
            ],
          },
          {
            element: (
              <ProtectedRoute
                requiredPermissions={[ACTIONS.USERS_VIEW, ACTIONS.USER_ATTACHMENTS_VIEW]}
              />
            ),
            children: [
              {
                path: ROUTES.DASHBOARD.USERS.split("/").pop(),
                element: <UsersLayout />,
                children: [
                  { index: true, element: <UsersPage /> },
                  {
                    path: ROUTES.DASHBOARD.USER_ATTACHMENTS.split("/").pop(),
                    element: (
                      <UserAttachmentsRoute>
                        <AttachmentsPage />
                      </UserAttachmentsRoute>
                    ),
                  },
                ],
              },
            ],
          },
          {
            element: <ProtectedRoute requiredPermissions={[ACTIONS.ACTIVITY_LOGS_VIEW]} />,
            children: [
              {
                path: ROUTES.DASHBOARD.ACTIVITY_LOGS.split("/").pop(),
                element: <ActivityLogsPage />,
              },
            ],
          },
          {
            path: ROUTES.DASHBOARD.PROFILE.split("/").pop(),
            element: <ProfilePage />,
          },
          {
            path: "profile/edit",
            element: <EditProfilePage />,
          },
          {
            element: <ProtectedRoute requiredPermissions={[ACTIONS.SETTINGS_VIEW]} />,
            children: [
              {
                path: ROUTES.DASHBOARD.SETTINGS.split("/").pop(),
                element: <SettingsPage />,
              },
            ],
          },
          {
            path: "*",
            element: <NotFound />,
          },
        ],
      },
    ],
  },

  // 404 Not Found
  {
    path: "*",
    element: <NotFound fullScreen />,
  },
], {
  basename: import.meta.env.BASE_URL,
});
