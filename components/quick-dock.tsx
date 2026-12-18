"use client"

import { usePathname, useRouter } from "next/navigation"
import {
  FileText,
  GraduationCap,
  Home,
  ImageIcon,
  Layers,
  Maximize2,
  PenTool,
  Scissors,
} from "lucide-react"
import { MagnificationDock, type DockItemData } from "@/components/ui/magnification-dock"

export function QuickDock() {
  const router = useRouter()
  const pathname = usePathname()

  const items: DockItemData[] = [
    {
      icon: <Home className="h-4.5 w-4.5" />,
      label: "Home",
      active: pathname === "/",
      onClick: () => router.push("/"),
    },
    {
      icon: <FileText className="h-4.5 w-4.5" />,
      label: "Compress PDF",
      active: pathname.startsWith("/pdf-compressor"),
      onClick: () => router.push("/pdf-compressor"),
    },
    {
      icon: <ImageIcon className="h-4.5 w-4.5" />,
      label: "Compress Image",
      active: pathname.startsWith("/image-compressor"),
      onClick: () => router.push("/image-compressor"),
    },
    {
      icon: <Layers className="h-4.5 w-4.5" />,
      label: "Merge PDF",
      active: pathname.startsWith("/merge-pdf"),
      onClick: () => router.push("/merge-pdf"),
    },
    {
      icon: <Scissors className="h-4.5 w-4.5" />,
      label: "Split PDF",
      active: pathname.startsWith("/split-pdf"),
      onClick: () => router.push("/split-pdf"),
    },
    {
      icon: <PenTool className="h-4.5 w-4.5" />,
      label: "Sign PDF",
      active: pathname.startsWith("/sign-pdf"),
      onClick: () => router.push("/sign-pdf"),
    },
    {
      icon: <GraduationCap className="h-4.5 w-4.5" />,
      label: "SSC Photo",
      active: pathname.startsWith("/ssc-photo-resizer"),
      onClick: () => router.push("/ssc-photo-resizer"),
    },
    {
      icon: <Maximize2 className="h-4.5 w-4.5" />,
      label: "Upscaler",
      active: pathname.startsWith("/image-upscaler"),
      onClick: () => router.push("/image-upscaler"),
    },
  ]

  return (
    <div className="hidden md:flex fixed bottom-4 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
      <MagnificationDock
        items={items}
        panelHeight={58}
        dockHeight={86}
        baseItemSize={42}
        magnification={62}
        distance={160}
      />
    </div>
  )
}
