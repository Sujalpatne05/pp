import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import CheckInOutDialog from "@/components/CheckInOutDialog";
import LanguageSelector from "@/components/LanguageSelector";
import MobilePreview from "@/components/MobilePreview";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { Smartphone } from "lucide-react";
// InstallPWAButton intentionally not shown in UI

const DashboardHeader = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user, refresh } = useAuth();
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const handleLogout = async () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("authToken"); // legacy key cleanup
      await refresh();
    } finally {
      navigate("/login");
    }
  };
  
  return (
    <header className="sticky top-0 z-40 flex h-14 md:h-16 items-center justify-between border-b border-border bg-card px-3 md:px-6">
      <div className="flex items-center gap-2 md:gap-4">
        <SidebarTrigger className="-ml-2 h-9 w-9" />
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <CheckInOutDialog />

        <LanguageSelector />

        {/* Mobile Preview Button - Hidden on mobile */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowMobilePreview(true)}
          className="hidden lg:flex h-9 w-9 md:h-10 md:w-10"
          title="Mobile Preview"
        >
          <Smartphone className="w-4 h-4" />
        </Button>

        {/** Install button hidden per request **/}

        {/* User info and actions */}
        <div className="hidden md:flex items-center gap-2">
          {user && (
            <>
              <Badge variant="outline" className="text-xs capitalize">
                {user.role.replace("_", " ")}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {user.name || user.username || user.email || "User"}
              </span>
            </>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 md:h-10 md:w-10">
              <Avatar>
                <AvatarFallback className="bg-primary text-primary-foreground text-xs md:text-sm">
                  {user?.name?.[0]?.toUpperCase() || user?.username?.[0]?.toUpperCase() || "A"}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40 md:w-48 bg-popover z-50">
            <DropdownMenuItem onClick={() => navigate("/dashboard/profile")}>
              {t("profile")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/dashboard/settings/company")}>
              {t("settings")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>
              {t("logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <MobilePreview
        isOpen={showMobilePreview}
        onClose={() => setShowMobilePreview(false)}
      />
    </header>
  );
};

export default DashboardHeader;
