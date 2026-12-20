import { useWindowDimensions } from "react-native";

import { layout } from "../theme";

export const MOBILE_MAX = 640;
export const TABLET_MAX = 1024;

/**
 * Responsive helper derived from the live window width.
 *
 * - mobile:  < 640px   (phones)
 * - tablet:  640-1024px (tablets, small laptops)
 * - desktop: >= 1024px  (laptops and up)
 *
 * `showSidebar` drives whether the navigation is a persistent sidebar or a
 * drawer, so layouts never need to guess.
 */
export function useBreakpoint() {
  const { width, height } = useWindowDimensions();

  const isMobile = width < MOBILE_MAX;
  const isTablet = width >= MOBILE_MAX && width < TABLET_MAX;
  const isDesktop = width >= TABLET_MAX;

  return {
    width,
    height,
    isMobile,
    isTablet,
    isDesktop,
    showSidebar: width >= layout.sidebarBreakpoint,
  };
}

export default useBreakpoint;
