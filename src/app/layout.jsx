import "../index.css";
import "../admin/AIReviewSummarization.css";
import "../admin/AdminDashboard.css";
import "../admin/AdminSettings.css";
import "../admin/BoardingRecommendations.css";
import "../admin/BoardingVerification.css";
import "../admin/ComplaintsManagement.css";
import "../admin/ReviewModeration.css";
import "../admin/SystemAnalytics.css";
import "../admin/UserManagement.css";
import "../components/StudentRegistration.css";

export const metadata = {
  title: "Boarding Buddy",
  description: "Student accommodation discovery system",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
